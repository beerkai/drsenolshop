// ═══════════════════════════════════════════════════════════════
// Anasayfa ürün kartı — ad, gramaj, fiyat (short_desc yok)
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'
import {
  findDefaultVariant,
  formatPrice,
  getProductImages,
  getProductStartingPrice,
  getVariantPrice,
} from '@/types'
import { getOptimizedImageUrl } from '@/lib/images'
import { INTRO_FREE_SHIPPING_LABEL, introImageAlt, isIntroPackageSlug } from '@/lib/intro-packages'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
import { getProductCardMetaLine } from '@/lib/product-card-present'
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
  shippingNote?: string
  squareFrame?: boolean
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

  const sizeLabel = getProductCardMetaLine(product, '')

  const hasDiscount =
    quote.original !== null && quote.original > quote.current && quote.discount > 0
  const listForShipping =
    quote.original && quote.original > quote.current ? quote.original : quote.current
  const squareFrame = isIntroPackageSlug(product.slug)

  return {
    slug: product.slug,
    name: product.name,
    sizeLabel,
    price: formatPrice(quote.current),
    compareAtPrice: hasDiscount && quote.original ? formatPrice(quote.original) : undefined,
    discountLabel: hasDiscount ? `-%${quote.discount}` : undefined,
    imageSrc: squareFrame ? src : getOptimizedImageUrl(src),
    imageAlt: introImageAlt(src) ?? product.name,
    shippingNote:
      squareFrame && listForShipping >= SHIPPING_FREE_THRESHOLD ? INTRO_FREE_SHIPPING_LABEL : undefined,
    squareFrame,
    tone: TONES[index % TONES.length] ?? 'sand',
    product,
  }
}