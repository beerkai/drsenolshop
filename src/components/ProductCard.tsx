// ═══════════════════════════════════════════════════════════════
// Ürün kartı — brand-ui sunumu + sepet / ürün linki
// ═══════════════════════════════════════════════════════════════

'use client'

import { Link } from '@/i18n/navigation'
import BrandProductCard from '@/components/brand-ui/ProductCard'
import { getOptimizedImageUrl } from '@/lib/images'
import { getProductCardTone, getProductTasteNote } from '@/lib/product-card-present'
import { customerOrderCap, useCart } from '@/lib/cart-context'
import { useProductLabels } from '@/lib/product-labels-context'
import type { ProductWithRelations } from '@/types'
import {
  findDefaultVariant,
  formatPrice,
  getProductImage,
  getProductImages,
  getProductStartingPrice,
  getVariantDisplayLabel,
  getVariantLabel,
  getVariantPrice,
  getVariantStock,
} from '@/types'

interface ProductCardProps {
  product: ProductWithRelations
  categoryOverride?: string
  specLabel?: string
  footnote?: string
  priority?: boolean
  /** Signature Series koyu kart stili */
  variant?: 'light' | 'dark'
}

function isInStock(product: ProductWithRelations): boolean {
  const variants = product.variants ?? []
  if (variants.length === 0) return (product.stock_quantity ?? 0) > 0
  return variants.some((v) => v.is_active !== false && getVariantStock(v) > 0)
}

export default function ProductCard({
  product,
  priority = false,
  variant = 'light',
}: ProductCardProps) {
  const labels = useProductLabels()
  const { dispatch, openCart } = useCart()

  const images = getProductImages(product)
  const primary =
    (images[0] ? getOptimizedImageUrl(images[0]) : null) ??
    (getProductImage(product) ? getOptimizedImageUrl(getProductImage(product)) : null)
  const priceQuote = getProductStartingPrice(product)
  const showcase = findDefaultVariant(product.variants ?? [])
  const sizeLabel = showcase ? getVariantDisplayLabel(showcase) : ''
  const tasteNote = getProductTasteNote(product)
  const inStock = isInStock(product)
  const tone = getProductCardTone(product)

  const hasDiscount =
    priceQuote &&
    priceQuote.original !== null &&
    priceQuote.original > priceQuote.current &&
    priceQuote.discount > 0

  const discountLabel = hasDiscount ? `-%${priceQuote.discount}` : undefined
  const price =
    priceQuote && priceQuote.current > 0
      ? formatPrice(priceQuote.current)
      : labels.variantPricePlaceholder
  const compareAtPrice =
    priceQuote?.original && priceQuote.original > priceQuote.current
      ? formatPrice(priceQuote.original)
      : undefined

  function handleAddToCart() {
    if (!inStock) return
    const selectedVariant = showcase
    const stock = selectedVariant ? getVariantStock(selectedVariant) : (product.stock_quantity ?? 0)
    const maxQty = stock > 0 ? customerOrderCap(stock) : 1
    const priceData = selectedVariant
      ? getVariantPrice(selectedVariant, Date.now(), product.slug)
      : null
    const currentPrice =
      priceData?.current ??
      (product.base_price && product.base_price > 0 ? product.base_price : 0)

    dispatch({
      type: 'ADD',
      quantity: 1,
      item: {
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        name: product.name,
        slug: product.slug,
        image: getProductImage(product),
        price: currentPrice,
        variantLabel: selectedVariant ? getVariantLabel(selectedVariant) : null,
        maxQuantity: maxQty,
      },
    })
    openCart()
  }

  const card = (
    <BrandProductCard
      name={product.name}
      tasteNote={tasteNote}
      sizeLabel={sizeLabel}
      price={price}
      compareAtPrice={compareAtPrice}
      discountLabel={discountLabel}
      imageSrc={primary ?? '/icon.svg'}
      imageAlt={product.name}
      tone={tone}
      inStock={inStock}
      imagePriority={priority}
      presentation={variant}
      onAdd={handleAddToCart}
    />
  )

  const shell =
    variant === 'dark' ? (
      <div className="radius-brand-lg bg-charcoal-pure p-3">{card}</div>
    ) : (
      card
    )

  return (
    <Link
      href={`/urun/${product.slug}`}
      className={`brand-ui block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        inStock ? '' : 'opacity-80'
      }`}
      aria-label={product.name}
    >
      {shell}
    </Link>
  )
}