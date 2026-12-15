// ═══════════════════════════════════════════════════════════════
// Set / paket ürün bileşenleri — DB şeması yok; tek kaynak slug listesi
// ═══════════════════════════════════════════════════════════════

export type BundleComponentRef = {
  slug: string
  quantity?: number
}

const SIGNATURE_COLLECTION_6_IN_1: BundleComponentRef[] = [
  { slug: 'ginger-flora' },
  { slug: 'highland-propolis' },
  { slug: 'superblend-3' },
  { slug: 'superblend-5' },
  { slug: 'vitalis-chestnut' },
  { slug: 'wild-saffron-blend' },
]

const COMPOSITION_BY_BUNDLE_SLUG: Record<string, BundleComponentRef[]> = {
  'signature-collection-6-in-1': SIGNATURE_COLLECTION_6_IN_1,
}

export function getBundleComponentRefs(bundleSlug: string | null | undefined): BundleComponentRef[] | null {
  if (!bundleSlug) return null
  return COMPOSITION_BY_BUNDLE_SLUG[bundleSlug.trim().toLowerCase()] ?? null
}

export const BUNDLE_SET_TAGLINE_TR = '6 kavanoz bir arada'