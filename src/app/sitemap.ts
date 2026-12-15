import type { MetadataRoute } from 'next'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { getSiteUrl } from '@/lib/site-url'
import { listPublishedMirasJournalPosts } from '@/lib/miras-journal'
import { getGoldyliumCategoryIds } from '@/lib/goldylium-catalog'
import {
  getStorefrontHiddenCategorySlugSet,
  isGoldyliumPerfumeProductSlug,
} from '@/lib/goldylium-storefront-exit'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE_URL = getSiteUrl()
  const now = new Date()
  const goldylium = isGoldyliumStorefront()

  const honeyOnlyStatic = goldylium
    ? []
    : [
        { url: `${BASE_URL}/pages/link-tree`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.4 },
        { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.6 },
        ...listPublishedMirasJournalPosts().map((p) => ({
          url: `${BASE_URL}/blog/${p.slug}`,
          lastModified: new Date(p.publishedAt),
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        })),
        { url: `${BASE_URL}/saitabat-koyu`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 },
        { url: `${BASE_URL}/bilim-yaklasimimiz`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 },
        { url: `${BASE_URL}/analizler`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 },
        { url: `${BASE_URL}/basinda-biz`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5 },
      ]

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/koleksiyon`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...honeyOnlyStatic,
    ...(goldylium
      ? []
      : [{ url: `${BASE_URL}/hikaye`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 }]),
    // Yardım
    { url: `${BASE_URL}/kargo-teslimat`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/iade-degisim`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/sikca-sorulanlar`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/iletisim`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    // Yasal
    { url: `${BASE_URL}/gizlilik-politikasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/kvkk-aydinlatma`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/cerez-politikasi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/uyelik-sozlesmesi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/on-bilgilendirme-formu`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/mesafeli-satis-sozlesmesi`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  if (!isSupabaseConfigured()) return staticRoutes

  const supabase = getSupabase()

  const goldyliumCategorySlugs = await getStorefrontHiddenCategorySlugSet()
  const goldyliumCategoryIds = new Set(await getGoldyliumCategoryIds())

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from('categories').select('slug, updated_at').eq('is_active', true),
    supabase.from('products').select('slug, updated_at, category_id').eq('is_active', true),
  ])

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? [])
    .filter((c) =>
      goldylium ? goldyliumCategorySlugs.has(c.slug) : !goldyliumCategorySlugs.has(c.slug),
    )
    .map((c) => ({
      url: `${BASE_URL}/kategori/${c.slug}`,
      lastModified: c.updated_at ? new Date(c.updated_at) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))

  const productRoutes: MetadataRoute.Sitemap = (products ?? [])
    .filter((p) =>
      goldylium
        ? isGoldyliumPerfumeProductSlug(p.slug) ||
          (p.category_id != null && goldyliumCategoryIds.has(p.category_id))
        : !isGoldyliumPerfumeProductSlug(p.slug) &&
          !(p.category_id && goldyliumCategoryIds.has(p.category_id)),
    )
    .map((p) => ({
      url: `${BASE_URL}/urun/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))

  return [...staticRoutes, ...categoryRoutes, ...productRoutes]
}
