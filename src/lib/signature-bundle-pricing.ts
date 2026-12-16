// ═══════════════════════════════════════════════════════════════
// Signature paket raf fiyatı — zaman penceresi (DB discount_price üzerine yazar)
// ─ 4 paket: %30 yalnızca 31 Ara 2026 23:59:59 +03'e kadar; sonra liste
// ─ Kış Işığı: %40 31 Oca 2027'ye kadar (liste/kapanış ayrı kontrol)
// ═══════════════════════════════════════════════════════════════

import { roundMoney } from '@/lib/campaign'
import {
  getSignatureBundleBySlug,
  isKisIsigiBundle,
  isSignatureBundleListed,
  KIS_ISIGI_SALE_ENDS_AT,
  signatureBundleShelfPrice,
} from '@/lib/signature-bundles'

/** Botanik / Kovan / Orman / 7-in-1 — paket %30 bitişi (kampanya ile aynı gün) */
export const SIGNATURE_SHELF_DISCOUNT_ENDS_AT = '2026-12-31T23:59:59+03:00'

export function isSignatureShelfDiscountActive(slug: string | null | undefined, now = Date.now()): boolean {
  const def = getSignatureBundleBySlug(slug)
  if (!def || def.shelfDiscountPercent <= 0) return false

  if (isKisIsigiBundle(slug)) {
    return isSignatureBundleListed(slug, now)
  }

  const end = Date.parse(SIGNATURE_SHELF_DISCOUNT_ENDS_AT)
  if (!Number.isFinite(end)) return false
  return now <= end
}

/**
 * Paketlerde vitrin/satış için geçerli shelf discount (kampanya öncesi katman).
 * null → yalnızca liste fiyatı (variant.price).
 */
export function resolveSignatureBundleDiscountPrice(
  listPrice: number,
  slug: string | null | undefined,
  now = Date.now(),
): number | null {
  const def = getSignatureBundleBySlug(slug)
  if (!def || listPrice <= 0) return null

  if (isKisIsigiBundle(slug)) {
    if (!isSignatureBundleListed(slug, now)) return null
    return signatureBundleShelfPrice(listPrice, def.shelfDiscountPercent)
  }

  if (!isSignatureShelfDiscountActive(slug, now)) {
    return null
  }

  return signatureBundleShelfPrice(listPrice, def.shelfDiscountPercent)
}

export function signatureBundleListUnitPrice(
  listPrice: number,
  slug: string,
  now = Date.now(),
): number {
  const shelf = resolveSignatureBundleDiscountPrice(listPrice, slug, now)
  return shelf !== null && shelf > 0 && shelf < listPrice ? shelf : roundMoney(listPrice)
}