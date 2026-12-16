// ═══════════════════════════════════════════════════════════════
// Goldylium vitrinden çıkış — drsenol.shop yönlendirme hedefi
// goldylium.com canlı olunca yalnızca bu sabit güncellenir.
// ═══════════════════════════════════════════════════════════════

import { cache } from 'react'
import { getAllCategories } from './categories'
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from './catalog-scope'

/** Kalıcı 301 hedefi (şimdilik Signature; sonra https://goldylium.com) */
export const GOLDYLIUM_EXIT_REDIRECT_PATH = '/kategori/signature'

/** DB erişilemezse veya kök bulunamazsa (build / önizleme) */
export const GOLDYLIUM_CATEGORY_SLUGS_FALLBACK = [
  GOLDYLIUM_CATALOG_ROOT_SLUG,
  'kozmetik-kadin',
  'kozmetik-erkek',
  'kozmetik-unisex',
] as const

/** Eski yanlış slug'lar — yine de 301 (eski link / seed) */
const LEGACY_GOLDYLIUM_CATEGORY_SLUGS = [
  'kozmetik-kadin-parfumleri',
  'kozmetik-erkek-parfumleri',
  'kozmetik-unisex-parfumler',
] as const

/** Canlı parfüm ürün slug'ları — yönlendirme yedek listesi */
export const GOLDYLIUM_PERFUME_PRODUCT_SLUGS = [
  'sands-of-fire-erkek-parfumu-50-ml',
  'jannat-arz-erkek-parfumu-50-ml',
  'sovereign-veil-erkek-parfumu-50-ml',
  'flame-petal-kadin-parfumu-50-ml',
  'celestial-silk-kadin-parfumu-50-ml',
  'layali-zahra-kadin-parfumu-50-ml',
  'saffron-no-540-unisex-parfum-50-ml',
] as const

const GOLDYLIUM_PERFUME_SLUG_SET = new Set<string>(GOLDYLIUM_PERFUME_PRODUCT_SLUGS)

async function fetchGoldyliumCategorySlugsFromDb(): Promise<string[]> {
  const all = await getAllCategories()
  const root = all.find((c) => c.slug === GOLDYLIUM_CATALOG_ROOT_SLUG)
  if (!root) return [...GOLDYLIUM_CATEGORY_SLUGS_FALLBACK]
  const childSlugs = all.filter((c) => c.parent_id === root.id).map((c) => c.slug)
  if (childSlugs.length === 0) return [...GOLDYLIUM_CATEGORY_SLUGS_FALLBACK]
  return [root.slug, ...childSlugs]
}

/** Kozmetik kök + alt kategoriler — DB, yoksa fallback (build redirect için timeout opsiyonel) */
export async function loadGoldyliumCategorySlugs(options?: { timeoutMs?: number }): Promise<string[]> {
  try {
    const task = fetchGoldyliumCategorySlugsFromDb()
    if (options?.timeoutMs != null) {
      const ms = options.timeoutMs
      return await Promise.race([
        task,
        new Promise<string[]>((_, reject) => {
          setTimeout(() => reject(new Error('goldylium category slug load timeout')), ms)
        }),
      ])
    }
    return await task
  } catch {
    return [...GOLDYLIUM_CATEGORY_SLUGS_FALLBACK]
  }
}

export const resolveGoldyliumCategorySlugs = cache(loadGoldyliumCategorySlugs)

export async function getGoldyliumCategorySlugSet(): Promise<Set<string>> {
  const slugs = await resolveGoldyliumCategorySlugs()
  return new Set(slugs)
}

export async function isGoldyliumCategorySlug(slug: string): Promise<boolean> {
  const set = await getGoldyliumCategorySlugSet()
  return set.has(slug)
}

export function isGoldyliumCategorySlugFallback(slug: string): boolean {
  return (GOLDYLIUM_CATEGORY_SLUGS_FALLBACK as readonly string[]).includes(slug)
}

export function isGoldyliumPerfumeProductSlug(slug: string): boolean {
  return GOLDYLIUM_PERFUME_SLUG_SET.has(slug)
}

function categorySlugsForRedirects(slugsFromDb: string[]): string[] {
  return [...new Set([...slugsFromDb, ...GOLDYLIUM_CATEGORY_SLUGS_FALLBACK, ...LEGACY_GOLDYLIUM_CATEGORY_SLUGS])]
}

/** Mağaza API / sitemap — DB + fallback + legacy gizli slug birleşimi */
export async function getStorefrontHiddenCategorySlugSet(): Promise<Set<string>> {
  const slugs = await resolveGoldyliumCategorySlugs()
  return new Set(categorySlugsForRedirects(slugs))
}

export function unionStorefrontHiddenCategorySlugs(slugsFromDb: readonly string[]): Set<string> {
  return new Set(categorySlugsForRedirects([...slugsFromDb]))
}

/** next.config redirects() için TR + EN kalıcı yönlendirmeler */
export async function buildGoldyliumExitRedirects(): Promise<
  Array<{
    source: string
    destination: string
    statusCode: 301
  }>
> {
  const categorySlugs = categorySlugsForRedirects(
    await loadGoldyliumCategorySlugs({ timeoutMs: 5000 }),
  )
  const destTr = GOLDYLIUM_EXIT_REDIRECT_PATH
  // drsenol'da EN ara adresi kalkar; hedef aynı Türkçe 301 (/kategori/signature).
  const englishHidden = process.env.NEXT_PUBLIC_BRAND?.trim().toLowerCase() !== 'goldylium'
  const destEn = englishHidden ? destTr : `/en${GOLDYLIUM_EXIT_REDIRECT_PATH}`
  const out: Array<{ source: string; destination: string; statusCode: 301 }> = []

  const addPair = (path: string) => {
    out.push({ source: path, destination: destTr, statusCode: 301 })
    out.push({ source: `/en${path}`, destination: destEn, statusCode: 301 })
  }

  addPair('/goldylium')

  for (const slug of categorySlugs) {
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
  const checkSlug = (slug: string) =>
    h === `/kategori/${slug}` || h === `/en/kategori/${slug}` ||
    h === `/urun/${slug}` || h === `/en/urun/${slug}`

  for (const slug of GOLDYLIUM_CATEGORY_SLUGS_FALLBACK) {
    if (checkSlug(slug)) return true
  }
  for (const slug of LEGACY_GOLDYLIUM_CATEGORY_SLUGS) {
    if (h === `/kategori/${slug}` || h === `/en/kategori/${slug}`) return true
  }
  for (const slug of GOLDYLIUM_PERFUME_PRODUCT_SLUGS) {
    if (checkSlug(slug)) return true
  }
  return false
}
