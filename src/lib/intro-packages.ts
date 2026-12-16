// ═══════════════════════════════════════════════════════════════
// Tanışma paketleri — onaylı içerik (paketler.json)
// ─ Şema yok: mevcut paket modeli slug + bileşen listesi
// ─ Signature Series ve yılbaşı seçkisinden ayrı tutulur
// ─ Görseller public/paketler/siyah-kutu/ altında; klasör adı önbellek anahtarı
// ═══════════════════════════════════════════════════════════════

export const INTRO_CATEGORY_SLUG = 'tanisma-paketleri'
export const INTRO_CATEGORY_NAME = 'Tanışma Paketleri'
export const INTRO_CATEGORY_ID = 'b7a1c0de-1111-4000-8000-000000000001'

/** Aynı adlı dosya yenilendiğinde bu klasörü değiştir; tarayıcı yeni URL çeker. */
export const INTRO_IMAGE_REV = 'siyah-kutu'
export const INTRO_IMAGE_WIDTHS = [720, 1200, 1800] as const
export const INTRO_FREE_SHIPPING_LABEL = 'Ücretsiz kargo'
export const INTRO_PACK_LABEL = '3 × 355 g'

export type IntroComponent = {
  name: string
  slug: string
  grams: 355
  quantity: number
  listPrice: number
}

export type IntroGalleryShot = {
  /** public/paketler/<rev>/<folder>/<name>-<width>.webp */
  folder: string
  name: string
  alt: string
}

export type IntroPackageDefinition = {
  id: string
  variantId: string
  sku: string
  name: string
  slug: string
  description: string
  listPrice: number
  netGrams: number
  components: IntroComponent[]
  gallery: IntroGalleryShot[]
}

export const INTRO_PACKAGES: IntroPackageDefinition[] = [
  {
    id: 'b7a1c0de-1111-4000-8000-000000000011',
    variantId: 'b7a1c0de-1111-4000-8000-000000000012',
    sku: 'TANISMA-KLASIK-1065',
    name: 'Klasik Tanışma Paketi',
    slug: 'klasik-tanisma-paketi',
    description:
      'Kahvaltı sofranızda üç bala yer açın. Kestane ve Ihlamur Balı, Çam Balı ve Süzme Çiçek Balı, her biri 355 gramlık kavanozlarda, altın petek desenli siyah özel kutuda bir araya geliyor.',
    listPrice: 2700,
    netGrams: 1065,
    components: [
      { name: 'Kestane ve Ihlamur Balı', slug: 'kestane-ihlamur-bali', grams: 355, quantity: 1, listPrice: 1100 },
      { name: 'Çam Balı', slug: 'cam-bali', grams: 355, quantity: 1, listPrice: 800 },
      { name: 'Süzme Çiçek Balı', slug: 'cicek-bali', grams: 355, quantity: 1, listPrice: 800 },
    ],
    gallery: [
      {
        folder: 'klasik-tanisma-paketi',
        name: 'klasik-studyo',
        alt: 'Klasik Tanışma Paketi kutusu önünde Kestane ve Ihlamur, Çam ve Süzme Çiçek balları',
      },
      {
        folder: 'klasik-tanisma-paketi',
        name: 'klasik-gun-isigi',
        alt: 'Gün ışığında taş zemin üzerinde üç adet 355 g bal kavanozu ve Klasik Tanışma Paketi kutusu',
      },
      {
        folder: 'shared',
        name: 'kutu',
        alt: 'Dr. Şenol imzalı altın petek desenli siyah kutu',
      },
    ],
  },
  {
    id: 'b7a1c0de-1111-4000-8000-000000000021',
    variantId: 'b7a1c0de-1111-4000-8000-000000000022',
    sku: 'TANISMA-DAG-ORMAN-1065',
    name: 'Dağ ve Orman Tanışma Paketi',
    slug: 'dag-ve-orman-tanisma-paketi',
    description:
      'Dağ Balı, Kestane Balı ve Sedir Balı’nı yan yana tadın. Üç farklı balın rengini, kokusunu ve tadını kendi sofranızda karşılaştırın. Özel kutuda her çeşitten bir adet 355 gramlık kavanoz bulunur.',
    listPrice: 4400,
    netGrams: 1065,
    components: [
      { name: 'Dağ Balı', slug: 'dag-bali', grams: 355, quantity: 1, listPrice: 1300 },
      { name: 'Kestane Balı', slug: 'kestane-bali', grams: 355, quantity: 1, listPrice: 2000 },
      { name: 'Sedir Balı', slug: 'sedir-bali', grams: 355, quantity: 1, listPrice: 1100 },
    ],
    gallery: [
      {
        folder: 'dag-ve-orman-tanisma-paketi',
        name: 'dag-ve-orman-studyo',
        alt: 'Dağ ve Orman Tanışma Paketi kutusu önünde Dağ, Kestane ve Sedir balları',
      },
      {
        folder: 'dag-ve-orman-tanisma-paketi',
        name: 'dag-ve-orman-gun-batimi',
        alt: 'Gün batımında dağ manzarası önünde Dağ, Kestane ve Sedir balı kavanozları ile özel kutu',
      },
      {
        folder: 'shared',
        name: 'kutu',
        alt: 'Dr. Şenol imzalı altın petek desenli siyah kutu',
      },
    ],
  },
]

const BY_SLUG = new Map(INTRO_PACKAGES.map((pkg) => [pkg.slug, pkg]))
const BY_ID = new Map(INTRO_PACKAGES.map((pkg) => [pkg.id, pkg]))

export function introPackageSlugs(): string[] {
  return INTRO_PACKAGES.map((pkg) => pkg.slug)
}

export function isIntroPackageSlug(slug: string | null | undefined): boolean {
  if (!slug) return false
  return BY_SLUG.has(slug.trim().toLowerCase())
}

export function isIntroPackageId(id: string | null | undefined): boolean {
  if (!id) return false
  return BY_ID.has(id)
}

export function getIntroPackage(slug: string | null | undefined): IntroPackageDefinition | null {
  if (!slug) return null
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null
}

export function introPackageListPrice(slug: string | null | undefined): number | null {
  return getIntroPackage(slug)?.listPrice ?? null
}

export function introComponentSlugs(): string[] {
  const slugs = new Set<string>()
  for (const pkg of INTRO_PACKAGES) {
    for (const component of pkg.components) slugs.add(component.slug)
  }
  return [...slugs]
}

export function introComponentName(slug: string): string {
  for (const pkg of INTRO_PACKAGES) {
    const found = pkg.components.find((component) => component.slug === slug)
    if (found) return found.name
  }
  return slug
}

export function introPhotoSrc(folder: string, name: string, width = 1200): string {
  return `/paketler/${INTRO_IMAGE_REV}/${folder}/${name}-${width}.webp`
}

export function introPackageGalleryUrls(pkg: IntroPackageDefinition, width = 1200): string[] {
  return pkg.gallery.map((shot) => introPhotoSrc(shot.folder, shot.name, width))
}

/** 720 / 1200 / 1800 aynı kare. Eşleşmezse null — başka görseller yeniden üretilmez. */
export function packageImageSrcSet(src: string | null | undefined): string | null {
  if (!src) return null
  const match = src.match(/^(.*)-(\d+)\.webp$/)
  if (!match) return null
  const width = Number(match[2])
  if (!INTRO_IMAGE_WIDTHS.includes(width as (typeof INTRO_IMAGE_WIDTHS)[number])) return null
  return INTRO_IMAGE_WIDTHS.map((w) => `${match[1]}-${w}.webp ${w}w`).join(', ')
}

export function introImageAlt(src: string | null | undefined): string | null {
  if (!src) return null
  const match = src.match(/\/([^/]+)-\d+\.webp$/)
  if (!match) return null
  const name = match[1]
  for (const pkg of INTRO_PACKAGES) {
    const shot = pkg.gallery.find((item) => item.name === name)
    if (shot) return shot.alt
  }
  return null
}

export function introPackageMetaLine(): string {
  return `${INTRO_CATEGORY_NAME} · ${INTRO_PACK_LABEL} · 1.065 g`
}
