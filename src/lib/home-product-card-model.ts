// ═══════════════════════════════════════════════════════════════
// Anasayfa ürün kartı — ad, gramaj, fiyat (short_desc yok)
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'
import {
  findDefaultVariant,
  formatPrice,
  getProductImages,
  getProductStartingPrice,
  getVariantDisplayLabel,
  getVariantPrice,
} from '@/types'
import { getOptimizedImageUrl } from '@/lib/images'
import type { ProductCardTone } from '@/components/brand-ui/types'

export type HomeProductCardModel = {
  slug: string
  name: string
  sizeLabel: string
  price: string
  compareAtPrice?: string
  discountLabel?: string
  imageSrc: string
  imageAlt: string
  tone: ProductCardTone
  product: ProductWithRelations
}

const TONES: ProductCardTone[] = ['sand', 'lavender', 'sage', 'honey']

export function toHomeProductCardModel(
  product: ProductWithRelations,
  index: number,
): HomeProductCardModel | null {
  const images = getProductImages(product)
  const src = images[0]
  if (!src) return null

  const variant = findDefaultVariant(product.variants ?? [])
  const quote = variant
    ? getVariantPrice(variant, Date.now(), product.slug)
    : getProductStartingPrice(product)
  if (!quote || quote.current <= 0) return null

  const sizeLabel =
    variant != null
      ? getVariantDisplayLabel(variant)
      : product.variants?.[0]
        ? getVariantDisplayLabel(product.variants[0])
        : ''

  const hasDiscount =
    quote.original !== null && quote.original > quote.current && quote.discount > 0

  return {
    slug: product.slug,
    name: product.name,
    sizeLabel,
    price: formatPrice(quote.current),
    compareAtPrice: hasDiscount && quote.original ? formatPrice(quote.original) : undefined,
    discountLabel: hasDiscount ? `-%${quote.discount}` : undefined,
    imageSrc: getOptimizedImageUrl(src),
    imageAlt: product.name,
    tone: TONES[index % TONES.length] ?? 'sand',
    product,
  }
}