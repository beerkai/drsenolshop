// ═══════════════════════════════════════════════════════════════
// Sipariş stok hareketleri — düşüm + iade (idempotent)
// ─ Yalnız sunucu tarafı. RLS bypass için service_role kullanılır.
// ─ Her sipariş için tek seferlik düşüm: orders.stock_decremented_at
//   damgalandıktan sonra ikinci çağrı no-op.
// ─ Restore yalnız düşüm yapılmış sipariş için çalışır; çağrı sonrası
//   stock_decremented_at NULL'lanır (tekrar düşüm imkanı bırakır).
// ─ Kupon konsumpsiyon idempotency: consumeCouponForOrder atomic
//   güncellemeyle yarış durumlarını çözer.
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin } from './supabase'
import { applyBrandFilter } from '@/lib/brand'
import { orderCouponConsumeSelect } from '@/lib/brand/query-columns'
import { incrementCouponUsage } from './coupons'
import { isIntroPackageSlug } from '@/lib/intro-packages'
import { introPackageStockMoves } from '@/lib/intro-package-stock'
import { missingColumnFromPostgrest } from './order-schema-fallback'
import { variantSizeGrams, type ProductVariant } from '@/types'
import type { Order, OrderItem } from '@/types'

const LOG_PREFIX = '[stock]'

// ─── Atomic stamp helpers — yarış-güvenli geçişler ──────────────

/**
 * stock_decremented_at NULL ise NOW() yap; aksi halde no-op.
 * @returns Bu çağrı stamp'i set ettiyse true.
 */
async function tryClaimDecrement(orderId: string): Promise<'ok' | 'noop' | 'missing_column'> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('orders')
    .update({ stock_decremented_at: new Date().toISOString() })
    .eq('id', orderId)
    .is('stock_decremented_at', null)
    .select('id')
    .maybeSingle()

  if (error) {
    if (missingColumnFromPostgrest(error.message) === 'stock_decremented_at') {
      console.error(`${LOG_PREFIX} stock_decremented_at kolonu yok, damgasız düşüm yapılacak`)
      return 'missing_column'
    }
    console.error(`${LOG_PREFIX} claim decrement hata:`, error.message)
    return 'noop'
  }
  return data ? 'ok' : 'noop'
}

/**
 * stock_decremented_at NOT NULL ise NULL'la; aksi halde no-op.
 * @returns Bu çağrı NULL'ladıysa true.
 */
async function tryClaimRestore(orderId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('orders')
    .update({ stock_decremented_at: null })
    .eq('id', orderId)
    .not('stock_decremented_at', 'is', null)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error(`${LOG_PREFIX} claim restore hata:`, error.message)
    return false
  }
  return Boolean(data)
}

// ─── Düşük seviye: per-item stok hareketi ───────────────────────

async function find355VariantId(slug: string): Promise<string | null> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from('products')
    .select('variants:product_variants(*)')
    .eq('slug', slug)
    .limit(1)
  query = applyBrandFilter(query, { scope: 'storefront' })
  const { data, error } = await query.maybeSingle()
  if (error || !data) {
    if (error) console.error(`${LOG_PREFIX} 355 g varyant sorgusu (${slug}):`, error.message)
    return null
  }
  const variants = ((data as { variants?: ProductVariant[] | null }).variants ?? []).filter(
    (variant) => variant.is_active !== false,
  )
  const jar = variants.find((variant) => variantSizeGrams(variant) === 355)
  return jar?.id ?? null
}

/**
 * Tanışma paketi tek sipariş kalemidir. Stok, bileşen 355 g varyantlarından
 * bir kez düşer; paketin kendi satırı ayrıca düşülmez.
 */
async function expandStockMoves(
  items: OrderItem[],
): Promise<Array<{ variantId: string | null; productId: string | null; quantity: number }>> {
  const moves: Array<{ variantId: string | null; productId: string | null; quantity: number }> = []
  const variantIds = new Map<string, string | null>()

  for (const item of items) {
    const slug = item.product_slug?.trim().toLowerCase()
    if (slug && isIntroPackageSlug(slug)) {
      for (const component of introPackageStockMoves(slug, item.quantity)) {
        if (!variantIds.has(component.slug)) {
          variantIds.set(component.slug, await find355VariantId(component.slug))
        }
        const variantId = variantIds.get(component.slug) ?? null
        if (!variantId) {
          console.error(`${LOG_PREFIX} 355 g varyant bulunamadı: ${component.slug}`)
          continue
        }
        moves.push({ variantId, productId: null, quantity: component.quantity })
      }
      continue
    }

    moves.push({
      variantId: item.variant_id,
      productId: item.product_id,
      quantity: item.quantity,
    })
  }

  return moves
}

async function applyDelta(
  items: OrderItem[],
  direction: 'decrement' | 'increment'
): Promise<void> {
  const supabase = getSupabaseAdmin()
  const variantRpc = direction === 'decrement' ? 'decrement_variant_stock' : 'increment_variant_stock'
  const productRpc = direction === 'decrement' ? 'decrement_product_stock' : 'increment_product_stock'
  const moves = await expandStockMoves(items)

  for (const item of moves) {
    if (item.variantId) {
      const { error } = await supabase.rpc(variantRpc, {
        p_variant_id: item.variantId,
        p_quantity: item.quantity,
      })
      if (error) {
        console.error(`${LOG_PREFIX} ${direction} variant ${item.variantId}:`, error.message)
      }
    } else if (item.productId) {
      const { error } = await supabase.rpc(productRpc, {
        p_product_id: item.productId,
        p_quantity: item.quantity,
      })
      if (error) {
        console.error(`${LOG_PREFIX} ${direction} product ${item.productId}:`, error.message)
      }
    }
  }
}

// ─── Public API ─────────────────────────────────────────────────

export interface StockMutationResult {
  applied: boolean   // bu çağrı stok hareketi yaptıysa true (idempotent guard)
}

/**
 * Sipariş kalemleri için stoğu düşür. Aynı sipariş için ikinci çağrı no-op.
 */
export async function decrementOrderStock(
  order: Pick<Order, 'id' | 'stock_decremented_at'>,
  items: OrderItem[]
): Promise<StockMutationResult> {
  // Halihazırda düşüm yapılmışsa atla (cache'lenmiş satıra göre erken çık)
  if (order.stock_decremented_at) return { applied: false }

  const claimed = await tryClaimDecrement(order.id)
  if (claimed === 'noop') return { applied: false }

  await applyDelta(items, 'decrement')
  return { applied: true }
}

/**
 * Sipariş kalemleri için stoğu geri ekle. Düşüm yapılmamış siparişte no-op.
 */
export async function restoreOrderStock(
  order: Pick<Order, 'id' | 'stock_decremented_at'>,
  items: OrderItem[]
): Promise<StockMutationResult> {
  if (!order.stock_decremented_at) return { applied: false }

  const claimed = await tryClaimRestore(order.id)
  if (!claimed) return { applied: false }

  await applyDelta(items, 'increment')
  return { applied: true }
}

// ─── Kupon konsumpsiyonu (sipariş bazlı, yarış-güvenli) ─────────

/**
 * orders.coupon_code dolu ve coupon_consumed_at NULL ise atomic olarak
 * stamp'le; kuponun used_count'unu bir kez artır. İkinci çağrı no-op.
 *
 * Hem PayTR success'i hem admin paid PATCH'i bunu çağırabilir — yarış
 * durumunda yalnızca biri kazanır.
 */
export async function consumeCouponForOrder(orderId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('orders')
    .update({ coupon_consumed_at: new Date().toISOString() })
    .eq('id', orderId)
    .is('coupon_consumed_at', null)
    .not('coupon_code', 'is', null)
    .select(orderCouponConsumeSelect())
    .maybeSingle()

  if (error) {
    console.error(`${LOG_PREFIX} consume coupon hata:`, error.message)
    return
  }
  const row = data as { coupon_code?: string; brand?: string | null } | null
  const code = row?.coupon_code
  if (!code) return

  await incrementCouponUsage(code, row?.brand ?? undefined).catch((err) => {
    console.error(`${LOG_PREFIX} kupon sayacı artırılamadı:`, err)
  })
}
