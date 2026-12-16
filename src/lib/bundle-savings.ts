// ═══════════════════════════════════════════════════════════════
// Paket — bileşenlerin kampanyalı ayrı alım toplamı vs paket fiyatı
// ═══════════════════════════════════════════════════════════════

import { roundMoney } from '@/lib/campaign'
import { bundleSetTaglineForSlug, getBundleComponentRefs } from '@/lib/bundle-composition'
import {
  findDefaultVariant,
  getVariantPrice,
  type ProductWithRelations,
} from '@/types'
import { formatPrice } from '@/types'
import { isBundleProductSlug } from '@/lib/seasonal-config'

const SAVINGS_EPSILON = 0.004

export function computeBundleSeparatePurchaseTotal(
  components: ProductWithRelations[],
  now = Date.now(),
): number | null {
  if (components.length === 0) return null

  let total = 0
  for (const product of components) {
    const variants = product.variants ?? []
    const variant = findDefaultVariant(variants)
    if (!variant) return null
    const quote = getVariantPrice(variant, now, product.slug)
    if (!quote.current || quote.current <= 0) return null
    total += quote.current
  }

  return roundMoney(total)
}

export function resolveBundleSeparatePurchaseTotals(
  bundleSlug: string,
  componentProducts: ProductWithRelations[],
  now = Date.now(),
): number | null {
  const refs = getBundleComponentRefs(bundleSlug)
  if (!refs) return null

  const bySlug = new Map(componentProducts.map((p) => [p.slug.toLowerCase(), p]))
  const resolved: ProductWithRelations[] = []
  for (const ref of refs) {
    const product = bySlug.get(ref.slug.toLowerCase())
    if (!product) return null
    const qty = ref.quantity ?? 1
    for (let i = 0; i < qty; i++) resolved.push(product)
  }

  return computeBundleSeparatePurchaseTotal(resolved, now)
}

export type BundleSavingsCopy = {
  separatePurchaseTotal: number | null
  /** Kart / fiyat satırı altı */
  savingsLine: string | undefined
  bundleTagline: string | undefined
}

export function bundleSavingsCopy(
  bundleUnitPrice: number,
  separatePurchaseTotal: number | null | undefined,
  bundleSlug?: string | null,
): BundleSavingsCopy {
  const tagline = bundleSetTaglineForSlug(bundleSlug)
  const separate =
    separatePurchaseTotal !== null &&
    separatePurchaseTotal !== undefined &&
    separatePurchaseTotal > 0
      ? separatePurchaseTotal
      : null

  if (!separate || separate <= bundleUnitPrice + SAVINGS_EPSILON) {
    return {
      separatePurchaseTotal: separate,
      savingsLine: undefined,
      bundleTagline: tagline,
    }
  }

  return {
    separatePurchaseTotal: separate,
    savingsLine: `Ayrı ayrı alsanız ${formatPrice(separate)}`,
    bundleTagline: tagline,
  }
}

export function bundleSavingsFromProduct(
  product: ProductWithRelations,
  priceQuote: { current: number } | null,
): BundleSavingsCopy {
  if (!isBundleProductSlug(product.slug) || !priceQuote || priceQuote.current <= 0) {
    return { separatePurchaseTotal: null, savingsLine: undefined, bundleTagline: undefined }
  }

  const separate =
    product.bundleSeparatePurchaseTotal ??
    (priceQuote && 'separatePurchaseTotal' in priceQuote
      ? (priceQuote as { separatePurchaseTotal?: number | null }).separatePurchaseTotal
      : null)

  return bundleSavingsCopy(priceQuote.current, separate ?? null, product.slug)
}