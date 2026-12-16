// ═══════════════════════════════════════════════════════════════
// Signature paket vitrin fiyatı — kod kaynağı (DB discount üzerine)
// Kapsam: bu PR yalnızca Kış Işığı rozet/fiyat tutarlılığı için minimum tanım.
// Tam paket listesi PR #55 / ileride genişletilebilir.
// ═══════════════════════════════════════════════════════════════

import { roundMoney } from '@/lib/campaign'

export const KIS_ISIGI_SLUG = 'kis-isigi-yilbasi'

/** Europe/Istanbul — Kış Işığı satış penceresi sonu */
export const KIS_ISIGI_SALE_ENDS_AT = '2027-01-31T23:59:59+03:00'

type SignatureShelfDefinition = {
  slug: string
  shelfDiscountPercent: number
  seasonalSaleEndsAt: string | null
}

const KIS_ISIGI_DEFINITION: SignatureShelfDefinition = {
  slug: KIS_ISIGI_SLUG,
  shelfDiscountPercent: 40,
  seasonalSaleEndsAt: KIS_ISIGI_SALE_ENDS_AT,
}

export function getSignatureBundleBySlug(slug: string | null | undefined): SignatureShelfDefinition | null {
  if (!slug) return null
  const key = slug.trim().toLowerCase()
  if (key === KIS_ISIGI_SLUG) return KIS_ISIGI_DEFINITION
  return null
}

export function isKisIsigiBundle(slug: string | null | undefined): boolean {
  return slug?.trim().toLowerCase() === KIS_ISIGI_SLUG
}

/** Vitrin / sepet — sezon dışı paketler listelenmez */
export function isSignatureBundleListed(slug: string | null | undefined, now = Date.now()): boolean {
  const def = getSignatureBundleBySlug(slug)
  if (!def?.seasonalSaleEndsAt) return true
  const end = Date.parse(def.seasonalSaleEndsAt)
  if (!Number.isFinite(end)) return true
  return now <= end
}

export function signatureBundleShelfPrice(listPrice: number, discountPercent: number): number {
  return roundMoney((listPrice * (100 - discountPercent)) / 100)
}