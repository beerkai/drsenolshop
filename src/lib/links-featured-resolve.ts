// ═══════════════════════════════════════════════════════════════
// /links öne çıkan ürünler — yapılandırma + canlı katalog verisi
// ═══════════════════════════════════════════════════════════════

import { getLinksPageConfig } from '@/lib/cms/links-page-config'
import { introPackageMetaLine, isIntroPackageSlug } from '@/lib/intro-packages'
import { getProductsBySlugs } from '@/lib/products'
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
import { getOptimizedImageUrl } from '@/lib/images'

/** Supabase yokken veya ürün bulunamadığında yalnızca varsayılan dört slug için */
const DEFAULT_SLUG_FALLBACK: Record<
  string,
  { name: string; imagePath: string; sizeLabel: string; nameLang?: 'en' | 'tr' }
> = {
  'matcha-blend': {
    name: 'Matcha Blend',
    imagePath: 'matcha-blend/355/0.webp',
    sizeLabel: '355 g',
    nameLang: 'en',
  },
  'kestane-bali': {
    name: 'Kestane Balı',
    imagePath: 'kestane-bali/355/0.webp',
    sizeLabel: '355 g / 850 g',
  },
  'superblend-5': {
    name: 'Superblend 5',
    imagePath: 'superblend-5/355/0.webp',
    sizeLabel: 'Standart',
    nameLang: 'en',
  },
  'klasik-tanisma-paketi': {
    name: 'Klasik Tanışma Paketi',
    imagePath: 'klasik-tanisma-paketi/355/0.webp',
    sizeLabel: '3 × 355 g',
  },
}

export type LinksFeaturedCard = {
  id: string
  slug: string
  name: string
  nameLang?: 'en' | 'tr'
  subtitle: string
  sizeLabel: string
  price: string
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

function sizeLabelForProduct(product: ProductWithRelations): string {
  if (isIntroPackageSlug(product.slug)) return introPackageMetaLine()
  const meta = getProductCardMetaLine(product)
  const parts = meta.split(' · ')
  if (parts.length <= 1) return parts[0] ?? ''
  return parts.slice(1).join(' · ')
}

function cardFromProduct(
  product: ProductWithRelations,
  subtitle: string,
  position: number,
  locale: Locale,
): LinksFeaturedCard | null {
  const quote = getProductStartingPrice(product)
  const imageSrc = getProductImage(product)
  const name = shortDisplayName(product.name)
  return {
    id: product.id,
    slug: product.slug,
    name,
    nameLang: isLikelyEnglish(name) ? 'en' : 'tr',
    subtitle,
    sizeLabel: sizeLabelForProduct(product),
    price: quote ? formatPrice(quote.current) : '',
    href: localePath(`/urun/${product.slug}`, locale),
    imageSrc,
    imageAlt: name,
    position,
    inStock: isProductInStock(product),
  }
}

export async function resolveLinksFeaturedCards(locale: Locale): Promise<{
  sectionTitle: string
  cards: LinksFeaturedCard[]
}> {
  const config = await getLinksPageConfig()
  const slugs = config.items.map((i) => i.slug)
  const products = await getProductsBySlugs(slugs)

  const bySlug = new Map<string, ProductWithRelations>()
  const byId = new Map<string, ProductWithRelations>()
  for (const p of products) {
    bySlug.set(p.slug, p)
    byId.set(p.id, p)
  }

  const cards: LinksFeaturedCard[] = []
  let position = 0

  for (const item of config.items.slice(0, config.maxItems)) {
    const fromId = item.productId ? byId.get(item.productId) : undefined
    const product = fromId ?? bySlug.get(item.slug)

    if (product) {
      position += 1
      const inStock = isProductInStock(product)
      if (config.hideOutOfStock && !inStock) continue
      const card = cardFromProduct(product, item.subtitle, position, locale)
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
      href: localePath(`/urun/${item.slug}`, locale),
      imageSrc: getOptimizedImageUrl(fb.imagePath) || null,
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