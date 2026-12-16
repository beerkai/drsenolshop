// ═══════════════════════════════════════════════════════════════
// Set / paket ürün bileşenleri — DB şeması yok; tek kaynak slug listesi
// ═══════════════════════════════════════════════════════════════

import { bundleJarTaglineTr, getSignatureBundleBySlug } from '@/lib/signature-bundles'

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

const SIGNATURE_COLLECTION_7_IN_1: BundleComponentRef[] = [
  { slug: 'vitalis-chestnut' },
  { slug: 'superblend-3' },
  { slug: 'highland-propolis' },
  { slug: 'ginger-flora' },
  { slug: 'matcha-blend' },
  { slug: 'wild-saffron-blend' },
  { slug: 'superblend-5' },
]

const BOTANIK_UCLU: BundleComponentRef[] = [
  { slug: 'matcha-blend' },
  { slug: 'ginger-flora' },
  { slug: 'wild-saffron-blend' },
]

const KOVAN_IKILISI: BundleComponentRef[] = [
  { slug: 'superblend-3' },
  { slug: 'superblend-5' },
]

const ORMAN_IKILISI: BundleComponentRef[] = [
  { slug: 'vitalis-chestnut' },
  { slug: 'highland-propolis' },
]

const KIS_ISIGI: BundleComponentRef[] = [
  { slug: 'matcha-blend' },
  { slug: 'wild-saffron-blend' },
  { slug: 'superblend-5' },
  { slug: 'vitalis-chestnut' },
]

const COMPOSITION_BY_BUNDLE_SLUG: Record<string, BundleComponentRef[]> = {
  'signature-collection-6-in-1': SIGNATURE_COLLECTION_6_IN_1,
  'signature-collection-7-in-1': SIGNATURE_COLLECTION_7_IN_1,
  'botanik-uclu': BOTANIK_UCLU,
  'kovan-ikilisi': KOVAN_IKILISI,
  'orman-ikilisi': ORMAN_IKILISI,
  'kis-isigi-yilbasi': KIS_ISIGI,
}

export function getBundleComponentRefs(bundleSlug: string | null | undefined): BundleComponentRef[] | null {
  if (!bundleSlug) return null
  return COMPOSITION_BY_BUNDLE_SLUG[bundleSlug.trim().toLowerCase()] ?? null
}

/** Geriye dönük; yeni paketlerde slug'a göre kavanoz sayısı kullanın */
export const BUNDLE_SET_TAGLINE_TR = '6 kavanoz bir arada'

export function bundleSetTaglineForSlug(bundleSlug: string | null | undefined): string {
  const dynamic = bundleSlug ? bundleJarTaglineTr(bundleSlug) : null
  if (dynamic) return dynamic
  const def = bundleSlug ? getSignatureBundleBySlug(bundleSlug) : null
  if (def) return `${def.jarCount} kavanoz bir arada`
  return BUNDLE_SET_TAGLINE_TR
}