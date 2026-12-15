// ═══════════════════════════════════════════════════════════════
// Goldylium vitrinden çıkış — drsenol.shop yönlendirme hedefi
// goldylium.com canlı olunca yalnızca bu sabit güncellenir.
// ═══════════════════════════════════════════════════════════════

import { GOLDYLIUM_CATALOG_ROOT_SLUG } from './catalog-scope'

/** Kalıcı 301 hedefi (şimdilik Signature; sonra https://goldylium.com) */
export const GOLDYLIUM_EXIT_REDIRECT_PATH = '/kategori/signature'

/** Bilinen Goldylium kategori slug'ları (DB ile uyumlu) */
export const GOLDYLIUM_CATEGORY_SLUGS = [
  GOLDYLIUM_CATALOG_ROOT_SLUG,
  'kozmetik-kadin-parfumleri',
  'kozmetik-erkek-parfumleri',
  'kozmetik-unisex-parfumler',
] as const

/** Canlı parfüm ürün slug'ları — yönlendirme ve sitemap hariç tutma */
export const GOLDYLIUM_PERFUME_PRODUCT_SLUGS = [
  'sands-of-fire-erkek-parfumu-50-ml',
  'jannat-arz-erkek-parfumu-50-ml',
  'sovereign-veil-erkek-parfumu-50-ml',
  'flame-petal-kadin-parfumu-50-ml',
  'celestial-silk-kadin-parfumu-50-ml',
  'layali-zahra-kadin-parfumu-50-ml',
  'saffron-no-540-unisex-parfum-50-ml',
] as const

const GOLDYLIUM_CATEGORY_SLUG_SET = new Set<string>(GOLDYLIUM_CATEGORY_SLUGS)
const GOLDYLIUM_PERFUME_SLUG_SET = new Set<string>(GOLDYLIUM_PERFUME_PRODUCT_SLUGS)

export function isGoldyliumCategorySlug(slug: string): boolean {
  return GOLDYLIUM_CATEGORY_SLUG_SET.has(slug)
}

export function isGoldyliumPerfumeProductSlug(slug: string): boolean {
  return GOLDYLIUM_PERFUME_SLUG_SET.has(slug)
}

/** next.config redirects() için TR + EN kalıcı yönlendirmeler */
export function buildGoldyliumExitRedirects(): Array<{
  source: string
  destination: string
  statusCode: 301
}> {
  const destTr = GOLDYLIUM_EXIT_REDIRECT_PATH
  const destEn = `/en${GOLDYLIUM_EXIT_REDIRECT_PATH}`
  const out: Array<{ source: string; destination: string; statusCode: 301 }> = []

  const addPair = (path: string) => {
    out.push({ source: path, destination: destTr, statusCode: 301 })
    out.push({ source: `/en${path}`, destination: destEn, statusCode: 301 })
  }

  addPair('/goldylium')

  for (const slug of GOLDYLIUM_CATEGORY_SLUGS) {
    addPair(`/kategori/${slug}`)
  }

  for (const slug of GOLDYLIUM_PERFUME_PRODUCT_SLUGS) {
    addPair(`/urun/${slug}`)
  }

  return out
}

/** Mağaza menü/footer'dan çıkarılacak harici vitrin bağlantıları */
export function isGoldyliumStorefrontHref(href: string): boolean {
  const h = href.trim()
  if (!h) return false
  if (/\/goldylium\/?$/i.test(h) || h === '/goldylium' || h === '/en/goldylium') return true
  for (const slug of GOLDYLIUM_CATEGORY_SLUGS) {
    if (h === `/kategori/${slug}` || h === `/en/kategori/${slug}`) return true
  }
  for (const slug of GOLDYLIUM_PERFUME_PRODUCT_SLUGS) {
    if (h === `/urun/${slug}` || h === `/en/urun/${slug}`) return true
  }
  return false
}