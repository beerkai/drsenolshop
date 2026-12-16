// ═══════════════════════════════════════════════════════════════
// Sipariş işlemleri — sadece SUNUCU TARAFI
// ─ getSupabaseAdmin() ile RLS bypass ederek INSERT/UPDATE yapar
// ─ Bu modülü 'use client' dosyadan import etme
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from './supabase'
import { getBrand, isBrandDbFilterEnabled } from '@/lib/brand'
import { paytrConfigurationError } from '@/lib/paytr'
import { productMatchesStorefrontBrand } from './products'
import type { Order, OrderItem } from '@/types'
import type { CheckoutLine } from './cart-totals'
import { calculateTotals } from './cart-totals'
import { getProductsForCart } from './products'
import { getShippingConfig, calculateShipping, getBankInfo } from './site-settings'
import { validateCoupon, incrementCouponUsage } from './coupons'
import { retryWithoutMissingColumns } from './order-schema-fallback'
import { MAX_CUSTOMER_ORDER_QTY } from './order-qty'
import {
  isSignatureBundleListed,
  RETIRED_SIGNATURE_6_IN_1,
} from '@/lib/signature-bundles'
import { campaignUnitPrice } from './campaign'
import {
  findDefaultVariant,
  getVariantPrice,
  getVariantStock,
  getProductImage,
  getVariantLabel,
} from '@/types'

export interface ShippingAddress {
  full_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  district: string
  postal_code: string
  country: string
}

export interface ClientCartItem {
  productId: string
  variantId: string | null
  quantity: number
  /** Sepet uyarıları için istemci tarafı isim (sunucu doğrulamaz) */
  name?: string
}

export type CartLineRemoval = {
  productId: string
  variantId: string | null
  name: string
  message: string
  suggestHref?: string
}

export interface CreateOrderInput {
  customer_email: string
  customer_phone?: string
  customer_name: string
  shipping_address: ShippingAddress
  billing_address?: ShippingAddress
  payment_method?: 'bank_transfer' | 'paytr' | 'iyzico' | 'stripe' | 'cash_on_delivery'
  notes?: string
  items: ClientCartItem[]
  // Logged-in müşterinin Supabase auth.uid()'si; sadece API route'ta server-side
  // doldurulur. Client gönderse bile route override eder.
  user_id?: string | null
  // Kupon kodu — server-side yeniden doğrulanır (race-safe)
  coupon_code?: string | null
}

export type CreateOrderResult =
  | { ok: true; order: Order; items: OrderItem[] }
  | {
      ok: false
      code: 'INVALID_INPUT' | 'OUT_OF_STOCK' | 'PRODUCT_NOT_FOUND' | 'DB_ERROR' | 'NO_CONFIG'
      message: string
      details?: unknown
    }

// ─── Cart items doğrulama + enrichment ──────────────────────────
// Client'tan gelen productId/variantId/quantity → DB'den taze fiyat,
// stok ve tax_rate ile zenginleştirilir.
export async function validateCartItems(
  items: ClientCartItem[]
): Promise<
  | { ok: true; lines: CheckoutLine[]; removed: CartLineRemoval[] }
  | { ok: false; code: 'PRODUCT_NOT_FOUND' | 'OUT_OF_STOCK'; message: string }
> {
  if (items.length === 0) {
    return { ok: false, code: 'PRODUCT_NOT_FOUND', message: 'Sepet boş' }
  }

  const productIds = Array.from(new Set(items.map((i) => i.productId)))
  const products = await getProductsForCart(productIds)
  const productMap = new Map(products.map((p) => [p.id, p]))

  const lines: CheckoutLine[] = []
  const removed: CartLineRemoval[] = []

  for (const item of items) {
    const displayName = item.name?.trim() || 'Ürün'

    if (item.productId === RETIRED_SIGNATURE_6_IN_1.productId) {
      removed.push({
        productId: item.productId,
        variantId: item.variantId,
        name: displayName,
        message:
          'Signature Collection 6’lı paket satıştan kaldırıldı ve sepetinizden çıkarıldı. İsterseniz yeni 7’li koleksiyona göz atabilirsiniz — sepete siz eklemedikçe otomatik eklenmez.',
        suggestHref: '/urun/signature-collection-7-in-1',
      })
      continue
    }

    const product = productMap.get(item.productId)
    if (!product || product.is_active === false) {
      removed.push({
        productId: item.productId,
        variantId: item.variantId,
        name: displayName,
        message: `${displayName} artık satışta değil; sepetinizden çıkarıldı.`,
      })
      continue
    }

    if (!isSignatureBundleListed(product.slug)) {
      removed.push({
        productId: item.productId,
        variantId: item.variantId,
        name: product.name,
        message: `${product.name} için satış süresi doldu; sepetinizden çıkarıldı.`,
      })
      continue
    }

    if (!productMatchesStorefrontBrand(product)) {
      return {
        ok: false,
        code: 'PRODUCT_NOT_FOUND',
        message: 'Bu ürün seçili mağazada satılmıyor.',
      }
    }

    const variants = product.variants ?? []
    const variant = item.variantId
      ? variants.find((v) => v.id === item.variantId)
      : findDefaultVariant(variants)

    // Varyant yoksa product düzeyinde fiyat — base_price kullanılır
    let unitPrice: number
    let stock: number
    let variantLabel: string | null = null

    let listUnitPrice = 0
    let campaignLabel: string | null = null

    if (variant) {
      const pd = getVariantPrice(variant, Date.now(), product.slug)
      unitPrice = pd.current
      listUnitPrice = pd.original && pd.original > pd.current ? pd.original : pd.current
      campaignLabel = pd.campaignLabel
      stock = getVariantStock(variant)
      variantLabel = getVariantLabel(variant)
    } else {
      const pd = campaignUnitPrice(product.base_price ?? 0, Date.now(), product.slug)
      unitPrice = pd.current
      listUnitPrice = pd.original && pd.original > pd.current ? pd.original : pd.current
      campaignLabel = pd.campaignLabel
      stock = product.stock_quantity ?? 0
    }

    if (item.quantity > MAX_CUSTOMER_ORDER_QTY && stock > MAX_CUSTOMER_ORDER_QTY) {
      return {
        ok: false,
        code: 'OUT_OF_STOCK',
        message: `${product.name}${variantLabel ? ' / ' + variantLabel : ''} için en fazla ${MAX_CUSTOMER_ORDER_QTY} adet sipariş verebilirsiniz.`,
      }
    }
    if (stock < item.quantity) {
      return {
        ok: false,
        code: 'OUT_OF_STOCK',
        message: `Yetersiz stok: ${product.name}${variantLabel ? ' / ' + variantLabel : ''}`,
      }
    }

    lines.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      name: product.name,
      slug: product.slug,
      image: getProductImage(product),
      variantLabel,
      unitPrice,
      listUnitPrice,
      campaignLabel,
      taxRate: Number(product.tax_rate ?? 0),
      quantity: item.quantity,
    })
  }

  if (lines.length === 0) {
    const primary = removed[0]
    return {
      ok: false,
      code: 'PRODUCT_NOT_FOUND',
      message: primary?.message ?? 'Sepetteki ürünler satıştan kaldırıldı.',
    }
  }

  return { ok: true, lines, removed }
}

// ─── Sipariş oluştur ────────────────────────────────────────────
export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, code: 'NO_CONFIG', message: 'Supabase yapılandırılmamış' }
  }

  // 1) Input doğrulama (temel)
  const errors: string[] = []
  if (!input.customer_email?.trim() || !input.customer_email.includes('@')) errors.push('Geçerli e-mail gerekli')
  if (!input.customer_name?.trim()) errors.push('Ad/Soyad gerekli')
  if (!input.shipping_address) errors.push('Teslimat adresi gerekli')
  else {
    const a = input.shipping_address
    if (!a.full_name?.trim()) errors.push('Adres: ad/soyad gerekli')
    if (!a.phone?.trim()) errors.push('Adres: telefon gerekli')
    if (!a.address_line1?.trim()) errors.push('Adres: sokak/cadde gerekli')
    if (!a.city?.trim()) errors.push('Adres: şehir gerekli')
    if (!a.district?.trim()) errors.push('Adres: ilçe gerekli')
  }
  if (!input.items || input.items.length === 0) errors.push('Sepet boş')
  if (errors.length > 0) {
    return { ok: false, code: 'INVALID_INPUT', message: errors.join('; ') }
  }

  // 2) Cart doğrula
  const validated = await validateCartItems(input.items)
  if (!validated.ok) {
    return { ok: false, code: validated.code, message: validated.message }
  }

  // 3) Totals hesapla — kargo site_settings'ten okunur
  const draftTotals = calculateTotals(validated.lines, { shippingCost: 0 })
  const shippingConfig = await getShippingConfig()
  const shippingCost = calculateShipping(draftTotals.subtotal, shippingConfig)

  // Kupon doğrulama — server-side (client'tan gelen tutar güvenilmez)
  let discountAmount = 0
  let appliedCouponCode: string | null = null
  if (input.coupon_code) {
    const couponResult = await validateCoupon(input.coupon_code, draftTotals.subtotal)
    if (!couponResult.ok) {
      return { ok: false, code: 'INVALID_INPUT', message: couponResult.message }
    }
    discountAmount = couponResult.discount
    appliedCouponCode = couponResult.code
  }

  const totals = calculateTotals(validated.lines, { shippingCost, discountAmount })

  // 4) DB insert — orders + order_items
  const supabase = getSupabaseAdmin()

  const paymentMethod = input.payment_method ?? 'bank_transfer'
  const shopBrand = getBrand()
  if (paymentMethod === 'bank_transfer' && !(await getBankInfo()).enabled) {
    return { ok: false, code: 'INVALID_INPUT', message: 'Havale / EFT ile ödeme şu anda kabul edilmiyor.' }
  }
  if (paymentMethod === 'paytr') {
    const paytrErr = paytrConfigurationError(shopBrand)
    if (paytrErr) {
      return { ok: false, code: 'INVALID_INPUT', message: paytrErr }
    }
  }
  // PayTR'da kupon sayacı ödeme onayında artırılır (paytr-callback success).
  // Diğer yöntemlerde sipariş anında artırılır → coupon_consumed_at hemen
  // damgalanır (idempotency için stock.ts consumeCouponForOrder ile aynı
  // alanı kullanır; bir kez set edildikten sonra ikinci artırım yapılmaz).
  const consumeCouponNow = appliedCouponCode !== null && paymentMethod !== 'paytr'

  const orderInsert: Record<string, unknown> = {
    // order_number trigger ile otomatik
    status: 'pending',
    ...(isBrandDbFilterEnabled() ? { brand: shopBrand } : {}),
    customer_email: input.customer_email.trim(),
    customer_phone: input.customer_phone?.trim() || null,
    customer_name: input.customer_name.trim(),
    shipping_address: input.shipping_address,
    billing_address: input.billing_address ?? null,
    shipping_method: 'standard',
    shipping_cost: totals.shippingCost,
    subtotal: totals.subtotal,
    tax_amount: totals.taxAmount,
    discount_amount: totals.discountAmount,
    total_amount: totals.total,
    payment_method: paymentMethod,
    payment_status: 'pending',
    notes: input.notes?.trim() || null,
    user_id: input.user_id ?? null,
  }
  // Kupon yokken bu kolonları gönderme. Canlı şemada 0017 uygulanmadıysa
  // null bile "Could not find the 'coupon_code' column" ile tüm siparişi düşürür.
  if (appliedCouponCode) {
    orderInsert.coupon_code = appliedCouponCode
    orderInsert.coupon_consumed_at = consumeCouponNow ? new Date().toISOString() : null
  }

  const inserted = await retryWithoutMissingColumns<Order>(orderInsert, async (payload) => {
    const res = await supabase.from('orders').insert(payload).select().single()
    return { data: (res.data as Order | null) ?? null, error: res.error }
  })
  if (inserted.dropped.length > 0) {
    console.error('[createOrder] şemada olmayan kolonlar atlandı:', inserted.dropped.join(', '))
  }
  const orderRow = inserted.data
  const orderErr = inserted.error

  if (orderRow && appliedCouponCode && inserted.dropped.includes('coupon_code')) {
    const row = orderRow as { id: string; notes?: string | null }
    const notes = [row.notes, `Kupon: ${appliedCouponCode}`].filter(Boolean).join(' · ')
    await supabase.from('orders').update({ notes }).eq('id', row.id)
  }

  if (orderErr || !orderRow) {
    return {
      ok: false,
      code: 'DB_ERROR',
      message: 'Sipariş oluşturulamadı',
      details: orderErr?.message,
    }
  }

  // 5) order_items insert (snapshot)
  const itemsToInsert = validated.lines.map((line) => {
    const lineSubtotal = Math.round(line.unitPrice * line.quantity * 100) / 100
    return {
      order_id: orderRow.id,
      product_id: line.productId,
      variant_id: line.variantId,
      product_name: line.name,
      variant_label: line.variantLabel,
      product_slug: line.slug,
      product_image: line.image,
      unit_price: line.unitPrice,
      tax_rate: line.taxRate,
      quantity: line.quantity,
      subtotal: lineSubtotal,
    }
  })

  const { data: itemRows, error: itemsErr } = await supabase
    .from('order_items')
    .insert(itemsToInsert)
    .select()

  if (itemsErr) {
    // Order silinmiyor; admin paneli bunu görür ve manuel düzelt.
    return {
      ok: false,
      code: 'DB_ERROR',
      message: 'Sipariş kalemleri eklenirken hata',
      details: itemsErr.message,
    }
  }

  // 6) Stok düşür (atomic RPC)
  // Not: Şimdilik 'pending' siparişlerde stok bekletmiyoruz; ödeme alınıp
  // 'paid' olunca admin elle düşürür veya bir trigger handle eder.
  // (MVP: havale ödemesi için bu yaklaşım yeterli; iyzico/3DS sonrası
  //  callback'te stok düşürülür.)

  // 7) Kupon kullanım sayacını artır (best-effort; sipariş zaten kaydedildi)
  // PayTR'da bu adım atlanır — ödeme tamamlandığında paytr-callback +
  // stock.consumeCouponForOrder atomik artırır.
  if (consumeCouponNow && appliedCouponCode) {
    incrementCouponUsage(appliedCouponCode).catch((err) => {
      console.error('[createOrder] kupon sayacı artırılamadı:', err)
    })
  }

  return {
    ok: true,
    order: orderRow as Order,
    items: (itemRows ?? []) as OrderItem[],
  }
}

// ─── Sipariş okuma (public — order_number knowledge gating) ─────
export async function getOrderByNumber(orderNumber: string): Promise<
  | { order: Order; items: OrderItem[] }
  | null
> {
  if (!isSupabaseConfigured()) return null

  const supabase = getSupabaseAdmin()
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber)
    .maybeSingle()

  if (orderErr || !order) return null

  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('created_at', { ascending: true })

  return { order: order as Order, items: (items ?? []) as OrderItem[] }
}
