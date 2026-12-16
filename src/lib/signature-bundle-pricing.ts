// Kış Işığı — %40 shelf (kampanya %30 olsa bile satış fiyatı 6.780 TL kalır)

import {
  getSignatureBundleBySlug,
  isKisIsigiBundle,
  isSignatureBundleListed,
  signatureBundleShelfPrice,
} from '@/lib/signature-bundles'

/**
 * Paketlerde vitrin/satış için geçerli shelf discount (kampanya öncesi katman).
 * null → yalnızca liste fiyatı / DB discount_price.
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

  return null
}