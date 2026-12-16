// ═══════════════════════════════════════════════════════════════
// Set / paket ürün bileşenleri — DB şeması yok; tek kaynak slug listesi
// ═══════════════════════════════════════════════════════════════

export type BundleComponentRef = {
  slug: string
  quantity?: number
  /** Tanışma paketinde yalnız 355 g. Signature bileşenlerinde yok. */
  grams?: number
}

const SIGNATURE_COLLECTION_6_IN_1: BundleComponentRef[] = [
  { slug: 'ginger-flora' },
  { slug: 'highland-propolis' },
  { slug: 'superblend-3' },
  { slug: 'superblend-5' },
  { slug: 'vitalis-chestnut' },
  { slug: 'wild-saffron-blend' },
]

const KLASIK_TANISMA: BundleComponentRef[] = [
  { slug: 'kestane-ihlamur-bali', quantity: 1, grams: 355 },
  { slug: 'cam-bali', quantity: 1, grams: 355 },
  { slug: 'cicek-bali', quantity: 1, grams: 355 },
]

const DAG_VE_ORMAN_TANISMA: BundleComponentRef[] = [
  { slug: 'dag-bali', quantity: 1, grams: 355 },
  { slug: 'kestane-bali', quantity: 1, grams: 355 },
  { slug: 'sedir-bali', quantity: 1, grams: 355 },
]

const COMPOSITION_BY_BUNDLE_SLUG: Record<string, BundleComponentRef[]> = {
  'signature-collection-6-in-1': SIGNATURE_COLLECTION_6_IN_1,
  'klasik-tanisma-paketi': KLASIK_TANISMA,
  'dag-ve-orman-tanisma-paketi': DAG_VE_ORMAN_TANISMA,
}

export function getBundleComponentRefs(bundleSlug: string | null | undefined): BundleComponentRef[] | null {
  if (!bundleSlug) return null
  return COMPOSITION_BY_BUNDLE_SLUG[bundleSlug.trim().toLowerCase()] ?? null
}

export const BUNDLE_SET_TAGLINE_TR = '6 kavanoz bir arada'