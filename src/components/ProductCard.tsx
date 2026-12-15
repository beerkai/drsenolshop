// ═══════════════════════════════════════════════════════════════
// Ürün kartı — brand-ui sunumu + sepet / ürün linki
// ═══════════════════════════════════════════════════════════════

'use client'

import { Link } from '@/i18n/navigation'
import BrandProductCard from '@/components/brand-ui/ProductCard'
import { getOptimizedImageUrl } from '@/lib/images'
import { getProductCardMetaLine, getProductCardTone } from '@/lib/product-card-present'
import { customerOrderCap, useCart } from '@/lib/cart-context'
import { useProductLabels } from '@/lib/product-labels-context'
import type { ProductWithRelations } from '@/types'
import {
  findDefaultVariant,
  formatPrice,
  getProductImage,
  getProductImages,
  getProductStartingPrice,
  getVariantLabel,
  getVariantPrice,
  getVariantStock,
  isProductInStock,
} from '@/types'

interface ProductCardProps {
  product: ProductWithRelations
  categoryOverride?: string
  /** Örn. ana sayfa şeridi: `Yeni` */
  footnote?: string
  priority?: boolean
  variant?: 'light' | 'dark'
}

export default function ProductCard({
  product,
  categoryOverride,
  footnote,
  priority = false,
  variant = 'light',
}: ProductCardProps) {
  const labels = useProductLabels()
  const { dispatch, openCart } = useCart()

  const images = getProductImages(product)
  const primary =
    (images[0] ? getOptimizedImageUrl(images[0]) : null) ??
    (getProductImage(product) ? getOptimizedImageUrl(getProductImage(product)) : null)
  const showcase = findDefaultVariant(product.variants ?? [])
  const priceQuote = getProductStartingPrice(product)
  const inStock = isProductInStock(product)
  const showcaseStock = showcase ? getVariantStock(showcase) : (product.stock_quantity ?? 0)
  const canQuickAdd = inStock && showcaseStock > 0
  const tone = getProductCardTone(product)
  const metaLine = getProductCardMetaLine(product, categoryOverride)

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

  const productBadge = product.badge?.trim() || undefined
  const limitedBatchNote = product.limited_batch_label?.trim() || undefined
  const separateTotal =
    priceQuote?.separatePurchaseTotal && priceQuote.separatePurchaseTotal > 0
      ? priceQuote.separatePurchaseTotal
      : priceQuote?.isSetBundle &&
          priceQuote.original &&
          priceQuote.original > priceQuote.current
        ? priceQuote.original
        : null
  const savingsLine =
    priceQuote?.isSetBundle && separateTotal
      ? `Ayrı ayrı alsanız ${formatPrice(separateTotal)}`
      : undefined

  function handleAddToCart() {
    if (!canQuickAdd || !showcase) return
    const maxQty = customerOrderCap(showcaseStock)
    const priceData = getVariantPrice(showcase, Date.now(), product.slug)
    const currentPrice = priceData.current

    dispatch({
      type: 'ADD',
      quantity: 1,
      item: {
        productId: product.id,
        variantId: showcase.id,
        name: product.name,
        slug: product.slug,
        image: getProductImage(product),
        price: currentPrice,
        variantLabel: getVariantLabel(showcase),
        maxQuantity: maxQty,
      },
    })
    openCart()
  }

  const card = (
    <BrandProductCard
      name={product.name}
      metaLine={metaLine || undefined}
      price={price}
      compareAtPrice={compareAtPrice}
      discountLabel={discountLabel}
      productBadge={productBadge}
      limitedBatchNote={limitedBatchNote}
      savingsLine={savingsLine}
      footnote={footnote}
      outOfStockLabel={!inStock ? labels.outOfStock : undefined}
      imageSrc={primary ?? '/icon.svg'}
      imageAlt={product.name}
      tone={tone}
      canQuickAdd={canQuickAdd}
      imagePriority={priority}
      presentation={variant}
      onAdd={handleAddToCart}
    />
  )

  const shell =
    variant === 'dark' ? (
      <div className="radius-brand-lg bg-primary p-3">{card}</div>
    ) : (
      card
    )

  return (
    <Link
      href={`/urun/${product.slug}`}
      className={`brand-ui block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        inStock ? '' : 'opacity-90'
      }`}
      aria-label={product.name}
    >
      {shell}
    </Link>
  )
}