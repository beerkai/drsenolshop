// ═══════════════════════════════════════════════════════════════
// Katalog indirimleri — eşleştirme ve fiyat tavanı (saf fonksiyon)
// ═══════════════════════════════════════════════════════════════

import { roundMoney } from '@/lib/campaign'
import type {
  CatalogDiscountIndex,
  CatalogDiscountRow,
  CatalogPricingOpts,
} from '@/lib/catalog-discounts-types'

export type { CatalogDiscountIndex, CatalogPricingOpts } from '@/lib/catalog-discounts-types'

export function isDiscountInWindow(row: CatalogDiscountRow, now = Date.now()): boolean {
  if (!row.is_active) return false
  if (row.starts_at) {
    const s = Date.parse(row.starts_at)
    if (Number.isFinite(s) && now < s) return false
  }
  if (row.ends_at) {
    const e = Date.parse(row.ends_at)
    if (Number.isFinite(e) && now > e) return false
  }
  return true
}

function discountAppliesToProduct(
  row: CatalogDiscountRow,
  productId: string | null | undefined,
  categoryId: string | null | undefined,
  index: CatalogDiscountIndex,
): boolean {
  if (row.scope_type === 'all') return true
  if (row.scope_type === 'category') {
    return Boolean(row.category_id && categoryId && row.category_id === categoryId)
  }
  if (row.scope_type === 'products') {
    const ids = index.productIdsByDiscount[row.id] ?? []
    return Boolean(productId && ids.includes(productId))
  }
  return false
}

/** Liste fiyatından katalog indirimiyle tavan (müşteri için en düşük eşleşen) */
export function catalogCapForListPrice(
  listPrice: number,
  row: CatalogDiscountRow,
): number | null {
  const price = roundMoney(listPrice)
  if (price <= 0) return null
  if (row.discount_type === 'percent') {
    const pct = Math.min(100, Math.max(0, row.discount_value))
    return roundMoney((price * (100 - pct)) / 100)
  }
  const off = roundMoney(row.discount_value)
  if (off <= 0) return price
  return roundMoney(Math.max(0, price - off))
}

export interface ResolvedCatalogOffer {
  capPrice: number
  label: string
  discountId: string
}

/** Aktif katalog indirimlerinden bu ürüne uyan en düşük tavan (öncelik: daha düşük fiyat, sonra priority) */
export function resolveBestCatalogOffer(
  listPrice: number,
  now: number,
  productId: string | null | undefined,
  categoryId: string | null | undefined,
  index: CatalogDiscountIndex | null | undefined,
): ResolvedCatalogOffer | null {
  if (!index?.loadedFromDb || index.discounts.length === 0) return null

  let best: (ResolvedCatalogOffer & { priority: number }) | null = null

  for (const row of index.discounts) {
    if (!isDiscountInWindow(row, now)) continue
    if (!discountAppliesToProduct(row, productId, categoryId, index)) continue
    const cap = catalogCapForListPrice(listPrice, row)
    if (cap === null || cap <= 0 || cap >= listPrice) continue

    const candidate = { capPrice: cap, label: row.name, discountId: row.id, priority: row.priority }
    if (!best) {
      best = candidate
      continue
    }
    if (candidate.capPrice < best.capPrice - 0.001) {
      best = candidate
      continue
    }
    if (Math.abs(candidate.capPrice - best.capPrice) < 0.001 && candidate.priority > best.priority) {
      best = candidate
    }
  }

  if (!best) return null
  return { capPrice: best.capPrice, label: best.label, discountId: best.discountId }
}

let clientSnapshot: CatalogDiscountIndex | null = null

export function setCatalogPricingSnapshot(index: CatalogDiscountIndex | null) {
  clientSnapshot = index
}

export function getCatalogPricingSnapshot(): CatalogDiscountIndex | null {
  return clientSnapshot
}

export function resolveCatalogPricingOpts(
  extra?: CatalogPricingOpts | null,
): CatalogPricingOpts {
  return {
    productId: extra?.productId,
    categoryId: extra?.categoryId,
    catalogIndex: extra?.catalogIndex ?? getCatalogPricingSnapshot(),
  }
}