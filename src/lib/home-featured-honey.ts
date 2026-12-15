// ═══════════════════════════════════════════════════════════════
// Anasayfa bal ızgarası — sabit slug sırası (DB slug'ları değişmez)
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'
import { getProducts } from '@/lib/products'
import { isSupabaseConfigured } from '@/lib/supabase'

export const HOME_FEATURED_HONEY_SLUGS = [
  'kestane-bali',
  'kekik-bali',
  'cam-bali',
  'dag-bali',
] as const

export async function getHomeFeaturedHoneyProducts(): Promise<ProductWithRelations[]> {
  if (!isSupabaseConfigured()) return []

  const [{ products: fromBal }, { products: global }] = await Promise.all([
    getProducts({
      categorySlug: 'bal',
      isActive: true,
      inStockOnly: false,
      limit: 48,
      orderBy: 'popular',
    }),
    getProducts({
      isActive: true,
      inStockOnly: false,
      limit: 64,
      orderBy: 'name',
    }),
  ])

  const bySlug = new Map<string, ProductWithRelations>()
  for (const p of [...fromBal, ...global]) {
    if (p.is_active !== false) bySlug.set(p.slug, p)
  }

  const picked = HOME_FEATURED_HONEY_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (p): p is ProductWithRelations => Boolean(p),
  )

  if (picked.length >= HOME_FEATURED_HONEY_SLUGS.length) return picked

  const extras = fromBal.filter((p) => !HOME_FEATURED_HONEY_SLUGS.includes(p.slug as (typeof HOME_FEATURED_HONEY_SLUGS)[number]))
  while (picked.length < 4 && extras.length > 0) {
    const next = extras.shift()
    if (next && !picked.some((x) => x.id === next.id)) picked.push(next)
  }

  return picked.slice(0, 4)
}