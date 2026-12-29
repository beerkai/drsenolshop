// ═══════════════════════════════════════════════════════════════
// /links öne çıkan ürünler — yapılandırma + canlı katalog verisi
// ═══════════════════════════════════════════════════════════════

import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server'
import type { CatalogDiscountIndex } from '@/lib/catalog-discounts-types'
import { getLinksPageConfig } from '@/lib/cms/links-page-config'
import { INTRO_PACK_LABEL, isIntroPackageSlug } from '@/lib/intro-packages'
import { getProductsBySlugs } from '@/lib/products'
import { isSupabaseConfigured } from '@/lib/supabase'
import type { Locale } from '@/lib/i18n/locale'
import type { LinksPageConfig } from '@/types/links-page'
import {
  formatPrice,
  getProductImage,
  getProductStartingPrice,
  isProductInStock,
  type ProductWithRelations,
} from '@/types'
import { getProductCardMetaLine } from '@/lib/product-card-present'
import { isLikelyEnglish } from '@/lib/text-lang'
import { getImageUrl, getOptimizedImageUrl } from '@/lib/images'

/** Yalnızca Supabase yapılandırılmamış önizleme / build için */
const DEFAULT_SLUG_FALLBACK: Record<
  string,
  {
    name: string
    image: string
    sizeLabel: string
    nameLang?: 'en' | 'tr'
  }
> = {
  'matcha-blend': {
    name: 'Matcha Blend',
    image: 'matcha-blend/0.webp',
    sizeLabel: '355 g',
    nameLang: 'en',
  },
  'kestane-bali': {
    name: 'Kestane Balı',
    image: 'kestane-bali/0.webp',
    sizeLabel: '355 g / 850 g',
  },
  'superblend-5': {
    name: 'Superblend 5',
    image: 'superblend-5/0.webp',
    sizeLabel: '',
    nameLang: 'en',
  },
  'klasik-tanisma-paketi': {
    name: 'Klasik Tanışma Paketi',
    image: '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-studyo-1200.webp',
    sizeLabel: '3 × 355 g',
  },
}

function linksProductImageSrc(product: ProductWithRelations): string | null {
  const candidates = [
    product.image_url,
    ...(product.images ?? []),
  ]
    .map((v) => (v != null ? String(v).trim() : ''))
    .filter(Boolean)

  for (const raw of candidates) {
    const optimized = getOptimizedImageUrl(raw)
    if (optimized) return optimized
    const full = getImageUrl(raw)
    if (full) return full
  }

  return null
}

function fallbackImageSrc(image: string): string | null {
  const v = image.trim()
  if (!v) return null
  if (v.startsWith('/')) return v
  const optimized = getOptimizedImageUrl(v)
  if (optimized) return optimized
  return getImageUrl(v) || null
}

export type LinksFeaturedCard = {
  id: string
  slug: string
  name: string
  nameLang?: 'en' | 'tr'
  subtitle: string
  sizeLabel: string
  price: string
  /** Kampanyasız / liste fiyatı (çizili); yoksa null */
  comparePrice: string | null
  /** Örn. -%30 — comparePrice varsa */
  discountLabel: string | null
  href: string
  imageSrc: string | null
  imageAlt: string
  position: number
  inStock: boolean
}

function localePath(path: string, locale: Locale): string {
  return locale === 'en' ? `/en${path}` : path
}

function shortDisplayName(name: string): string {
  const pipe = name.indexOf('|')
  if (pipe > 0) return name.slice(0, pipe).trim()
  const dot = name.indexOf(' · ')
  if (dot > 0) return name.slice(0, dot).trim()
  return name.trim()
}

function linksCardSizeLabel(product: ProductWithRelations): string {
  if (isIntroPackageSlug(product.slug)) return INTRO_PACK_LABEL

  const meta = getProductCardMetaLine(product)
  const parts = meta
    .split(' · ')
    .map((p) => p.trim())
    .filter(Boolean)

  if (parts.length <= 1) return ''

  const sizePart = parts.slice(1).join(' · ')
  if (!sizePart || sizePart === 'Standart') return ''

  return sizePart
}

function cardFromProduct(
  product: ProductWithRelations,
  subtitle: string,
  position: number,
  locale: Locale,
  catalogIndex: CatalogDiscountIndex | null,
): LinksFeaturedCard | null {
  const quote = getProductStartingPrice(product, Date.now(), {
    productId: product.id,
    categoryId: product.category_id,
    catalogIndex,
  })
  if (!quote) return null

  const hasDiscount =
    quote.original !== null && quote.original > quote.current && quote.discount > 0
  const imageSrc = linksProductImageSrc(product) ?? getProductImage(product)
  const name = shortDisplayName(product.name)
  return {
    id: product.id,
    slug: product.slug,
    name,
    nameLang: isLikelyEnglish(name) ? 'en' : 'tr',
    subtitle,
    sizeLabel: linksCardSizeLabel(product),
    price: formatPrice(quote.current),
    comparePrice:
      quote.original !== null && quote.original > quote.current
        ? formatPrice(quote.original)
        : null,
    discountLabel: hasDiscount ? `-%${quote.discount}` : null,
    href: localePath(`/urun/${product.slug}`, locale),
    imageSrc,
    imageAlt: name,
    position,
    inStock: isProductInStock(product),
  }
}

async function fetchLiveStorefrontProductsBySlug(
  slugs: string[],
): Promise<Map<string, ProductWithRelations>> {
  const unique = [...new Set(slugs.map((s) => s.trim().toLowerCase()).filter(Boolean))]
  if (unique.length === 0) return new Map()

  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.drsenol.shop').replace(/\/$/, '')
  try {
    const res = await fetch(`${site}/api/products?limit=200`, {
      next: { revalidate: 120 },
    })
    if (!res.ok) return new Map()
    const body = (await res.json()) as { products?: ProductWithRelations[] }
    const list = body.products ?? []
    const wanted = new Set(unique)
    const map = new Map<string, ProductWithRelations>()
    for (const p of list) {
      if (wanted.has(p.slug)) map.set(p.slug, p)
    }
    return map
  } catch {
    return new Map()
  }
}

export async function resolveLinksFeaturedCards(locale: Locale): Promise<{
  sectionTitle: string
  cards: LinksFeaturedCard[]
}> {
  const [config, catalogIndex] = await Promise.all([
    getLinksPageConfig(),
    getCatalogDiscountIndexForPricing(),
  ])
  const slugs = config.items.map((i) => i.slug)
  const products = await getProductsBySlugs(slugs)

  const bySlug = new Map<string, ProductWithRelations>()
  const byId = new Map<string, ProductWithRelations>()
  for (const p of products) {
    bySlug.set(p.slug, p)
    byId.set(p.id, p)
  }

  const liveBySlug =
    isSupabaseConfigured() || products.length >= slugs.length
      ? new Map<string, ProductWithRelations>()
      : await fetchLiveStorefrontProductsBySlug(slugs)

  const cards: LinksFeaturedCard[] = []
  let position = 0

  for (const item of config.items.slice(0, config.maxItems)) {
    const fromId = item.productId ? byId.get(item.productId) : undefined
    const product = fromId ?? bySlug.get(item.slug) ?? liveBySlug.get(item.slug)

    if (product) {
      position += 1
      const inStock = isProductInStock(product)
      if (config.hideOutOfStock && !inStock) continue
      const card = cardFromProduct(product, item.subtitle, position, locale, catalogIndex)
      if (card) cards.push(card)
      continue
    }

    const fb = DEFAULT_SLUG_FALLBACK[item.slug]
    if (!fb) continue
    position += 1
    cards.push({
      id: `fallback-${item.slug}`,
      slug: item.slug,
      name: fb.name,
      nameLang: fb.nameLang ?? (isLikelyEnglish(fb.name) ? 'en' : 'tr'),
      subtitle: item.subtitle,
      sizeLabel: fb.sizeLabel,
      price: '',
      comparePrice: null,
      discountLabel: null,
      href: localePath(`/urun/${item.slug}`, locale),
      imageSrc: fallbackImageSrc(fb.image),
      imageAlt: fb.name,
      position,
      inStock: true,
    })
  }

  const sectionTitle =
    locale === 'en' && config.sectionTitle === 'Videoda gördüklerin'
      ? 'What you saw in the video'
      : config.sectionTitle

  return { sectionTitle, cards }
}