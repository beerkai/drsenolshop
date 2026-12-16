// ═══════════════════════════════════════════════════════════════
// Signature Series paketleri — tek kaynak (fiyat, bileşen, sezon)
// JSON: docs/signature-paketler/Signature-Paketler.json (arşiv)
// ═══════════════════════════════════════════════════════════════

import { roundMoney } from '@/lib/campaign'

export const RETIRED_SIGNATURE_6_IN_1 = {
  productId: '01aa86f6-65ac-487e-a77a-dbf5d6f25d78',
  slug: 'signature-collection-6-in-1',
} as const

/** Europe/Istanbul — Kış Işığı satış penceresi sonu */
export const KIS_ISIGI_SALE_ENDS_AT = '2027-01-31T23:59:59+03:00'

export type SignatureBundleComponent = {
  name: string
  productId: string
  componentSlug: string
  listPrice: number
}

export type SignatureBundleDefinition = {
  slug: string
  productId: string
  variantId: string
  sku: string
  name: string
  subtitle: string
  headline: string
  description: string
  listPrice: number
  /** Onaylı paket indirimi (%); uygulama tarih penceresini signature-bundle-pricing belirler */
  shelfDiscountPercent: number
  jarCount: number
  components: SignatureBundleComponent[]
  /** 1-indexed CDN dosya adları: slug/N.webp */
  imageCount: number
  seasonalSaleEndsAt: string | null
  metadataTitle: string
  metadataDescription: string
}

const COMPONENT_SLUG_BY_PRODUCT_ID: Record<string, string> = {
  'be76e6e6-9059-4013-85b3-fc3fa8f1e3af': 'vitalis-chestnut',
  '9f1259bf-6255-4a8d-9561-36a223fafd46': 'superblend-3',
  '09866364-fd78-4819-8a39-b7b51b030986': 'highland-propolis',
  'c56e38d3-5c42-4a80-b623-6b00ee0a4b85': 'ginger-flora',
  'b45b93db-d65e-4f54-9749-88e9a24816cb': 'matcha-blend',
  '3f5ccb99-4c72-411a-aca9-7f9955ef5274': 'wild-saffron-blend',
  '3506cae1-21c7-47c3-b0ca-6f2aad9875c9': 'superblend-5',
}

function comp(
  name: string,
  productId: string,
  listPrice: number,
): SignatureBundleComponent {
  const componentSlug = COMPONENT_SLUG_BY_PRODUCT_ID[productId]
  if (!componentSlug) {
    throw new Error(`[signature-bundles] Bilinmeyen bileşen id: ${productId}`)
  }
  return { name, productId, componentSlug, listPrice }
}

export const SIGNATURE_BUNDLE_DEFINITIONS: SignatureBundleDefinition[] = [
  {
    slug: 'signature-collection-7-in-1',
    productId: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a',
    variantId: 'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6b',
    sku: 'SIG-PACK-7IN1-2026',
    name: 'Signature Collection 7-in-1',
    subtitle: '7 Kavanoz Bir Arada',
    headline: 'Yedi imza, tek koleksiyon.',
    description:
      'Matcha Blend’in katılmasıyla Signature Collection yedi çeşide ulaştı. Üç botanik karışımı, iki Superblend’i, Vitalis Chestnut+ ve Highland Propolis’i bir arada deneyin.',
    listPrice: 18400,
    shelfDiscountPercent: 30,
    jarCount: 7,
    imageCount: 6,
    seasonalSaleEndsAt: null,
    metadataTitle: 'Signature Collection 7-in-1 | 7 Kavanoz Bir Arada',
    metadataDescription:
      'Vitalis Chestnut+, Superblend 3 ve 5, Highland Propolis, Ginger & Flora, Matcha Blend ve Wild Saffron Blend — yedi imza karışım tek pakette. Ücretsiz kargo.',
    components: [
      comp('Vitalis Chestnut+', 'be76e6e6-9059-4013-85b3-fc3fa8f1e3af', 3600),
      comp('Superblend 3', '9f1259bf-6255-4a8d-9561-36a223fafd46', 2600),
      comp('Highland Propolis', '09866364-fd78-4819-8a39-b7b51b030986', 2300),
      comp('Ginger & Flora', 'c56e38d3-5c42-4a80-b623-6b00ee0a4b85', 2200),
      comp('Matcha Blend', 'b45b93db-d65e-4f54-9749-88e9a24816cb', 1200),
      comp('Wild Saffron Blend', '3f5ccb99-4c72-411a-aca9-7f9955ef5274', 3300),
      comp('Superblend 5', '3506cae1-21c7-47c3-b0ca-6f2aad9875c9', 3200),
    ],
  },
  {
    slug: 'botanik-uclu',
    productId: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b',
    variantId: 'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6c',
    sku: 'SIG-PACK-BOTANIK-3',
    name: 'Botanik Üçlü',
    subtitle: 'Matcha, Zencefil ve Safran',
    headline: 'Üç bitki, üç ayrı tat.',
    description:
      'İki çiçek balı karışımıyla başlayın. Matcha Blend’in hafif otsu tadını Ginger & Flora’nın zencefilli aromasıyla karşılaştırın. Tadıma kekik balı ve safranı buluşturan Wild Saffron Blend ile devam edin.',
    listPrice: 6700,
    shelfDiscountPercent: 30,
    jarCount: 3,
    imageCount: 4,
    seasonalSaleEndsAt: null,
    metadataTitle: 'Botanik Üçlü | Matcha, Zencefil ve Safran',
    metadataDescription:
      'Matcha Blend, Ginger & Flora ve Wild Saffron Blend — üç botanik karışımı tek pakette. Signature Series.',
    components: [
      comp('Matcha Blend', 'b45b93db-d65e-4f54-9749-88e9a24816cb', 1200),
      comp('Ginger & Flora', 'c56e38d3-5c42-4a80-b623-6b00ee0a4b85', 2200),
      comp('Wild Saffron Blend', '3f5ccb99-4c72-411a-aca9-7f9955ef5274', 3300),
    ],
  },
  {
    slug: 'kovan-ikilisi',
    productId: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c',
    variantId: 'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6d',
    sku: 'SIG-PACK-KOVAN-2',
    name: 'Kovan İkilisi',
    subtitle: 'Superblend 3 ve Superblend 5',
    headline: 'Üçten beşe.',
    description:
      'Superblend 3’te ham bal, polen ve arı sütü bir arada. Superblend 5 aynı üç bileşene propolis ve arı ekmeğini ekliyor. İki tarifi yan yana tatmak isteyenler için.',
    listPrice: 5800,
    shelfDiscountPercent: 30,
    jarCount: 2,
    imageCount: 4,
    seasonalSaleEndsAt: null,
    metadataTitle: 'Kovan İkilisi | Superblend 3 ve Superblend 5',
    metadataDescription: 'Superblend 3 ile Superblend 5 yan yana — kovanın üçlü ve beşli formülleri.',
    components: [
      comp('Superblend 3', '9f1259bf-6255-4a8d-9561-36a223fafd46', 2600),
      comp('Superblend 5', '3506cae1-21c7-47c3-b0ca-6f2aad9875c9', 3200),
    ],
  },
  {
    slug: 'orman-ikilisi',
    productId: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d',
    variantId: 'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6e',
    sku: 'SIG-PACK-ORMAN-2',
    name: 'Orman İkilisi',
    subtitle: 'Kestane ve Dağ Balı Karışımları',
    headline: 'Kestaneden yaylaya.',
    description:
      'Vitalis Chestnut+’ta kestane balına arı sütü eşlik ediyor. Highland Propolis’te ise dağ balı propolisle buluşuyor. İki farklı balın karakterini aynı sofrada keşfedin.',
    listPrice: 5900,
    shelfDiscountPercent: 30,
    jarCount: 2,
    imageCount: 4,
    seasonalSaleEndsAt: null,
    metadataTitle: 'Orman İkilisi | Vitalis Chestnut+ ve Highland Propolis',
    metadataDescription: 'Kestane ve dağ balı karakterleri — Vitalis Chestnut+ ile Highland Propolis bir arada.',
    components: [
      comp('Vitalis Chestnut+', 'be76e6e6-9059-4013-85b3-fc3fa8f1e3af', 3600),
      comp('Highland Propolis', '09866364-fd78-4819-8a39-b7b51b030986', 2300),
    ],
  },
  {
    slug: 'kis-isigi-yilbasi',
    productId: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e',
    variantId: 'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6f',
    sku: 'SIG-PACK-KIS-ISIGI-2026',
    name: 'Kış Işığı – Yılbaşı Seçkisi',
    subtitle: 'Yılbaşı Seçkisi',
    headline: 'Yeni yıla dört tatla.',
    description:
      'Yılbaşı sofrası için dört farklı kavanoz seçtik. Matcha Blend ve Wild Saffron Blend’in bitkisel aromalarına Superblend 5 ve kestane ballı Vitalis Chestnut+ eşlik ediyor. Bu dörtlü yalnızca yılbaşı döneminde sunulacak.',
    listPrice: 11300,
    shelfDiscountPercent: 40,
    jarCount: 4,
    imageCount: 4,
    seasonalSaleEndsAt: KIS_ISIGI_SALE_ENDS_AT,
    metadataTitle: 'Kış Işığı – Yılbaşı Seçkisi | 4 Kavanoz',
    metadataDescription:
      'Matcha Blend, Wild Saffron Blend, Superblend 5 ve Vitalis Chestnut+ — sınırlı süre yılbaşı seçkisi.',
    components: [
      comp('Matcha Blend', 'b45b93db-d65e-4f54-9749-88e9a24816cb', 1200),
      comp('Wild Saffron Blend', '3f5ccb99-4c72-411a-aca9-7f9955ef5274', 3300),
      comp('Superblend 5', '3506cae1-21c7-47c3-b0ca-6f2aad9875c9', 3200),
      comp('Vitalis Chestnut+', 'be76e6e6-9059-4013-85b3-fc3fa8f1e3af', 3600),
    ],
  },
]

const BY_SLUG = new Map(SIGNATURE_BUNDLE_DEFINITIONS.map((b) => [b.slug, b]))

export function getSignatureBundleBySlug(slug: string | null | undefined): SignatureBundleDefinition | null {
  if (!slug) return null
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null
}

export function signatureBundleSlugs(): string[] {
  return SIGNATURE_BUNDLE_DEFINITIONS.map((b) => b.slug)
}

export function signatureBundleShelfPrice(listPrice: number, discountPercent: number): number {
  return roundMoney((listPrice * (100 - discountPercent)) / 100)
}

export function bundleJarTaglineTr(slug: string): string | null {
  const def = getSignatureBundleBySlug(slug)
  if (!def) return null
  return `${def.jarCount} kavanoz bir arada`
}

/** Vitrin / sepet / sipariş — sezon dışı paketler listelenmez */
export function isSignatureBundleListed(slug: string | null | undefined, now = Date.now()): boolean {
  const def = getSignatureBundleBySlug(slug)
  if (!def?.seasonalSaleEndsAt) return true
  const end = Date.parse(def.seasonalSaleEndsAt)
  if (!Number.isFinite(end)) return true
  return now <= end
}

export const KIS_ISIGI_SLUG = 'kis-isigi-yilbasi'

export function isKisIsigiBundle(slug: string | null | undefined): boolean {
  return slug?.trim().toLowerCase() === KIS_ISIGI_SLUG
}

/** CDN products bucket altında göreli yollar */
export function signatureBundleImagePaths(slug: string): string[] {
  const def = getSignatureBundleBySlug(slug)
  if (!def) return []
  return Array.from({ length: def.imageCount }, (_, i) => `${slug}/${i + 1}.webp`)
}