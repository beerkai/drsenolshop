// ═══════════════════════════════════════════════════════════════
// Ürün kartı — brand-ui sunumu + sepet / ürün linki
// ═══════════════════════════════════════════════════════════════

'use client'

import { useRef, useState } from 'react'
import BrandProductCard from '@/components/brand-ui/ProductCard'
import QuickAddVariantSheet from '@/components/category/QuickAddVariantSheet'
import { getOptimizedImageUrl } from '@/lib/images'
import { getProductCardMetaLine, getProductCardTone, splitProductCardTitle } from '@/lib/product-card-present'
import {
  inStockVariants,
  needsVariantPickerBeforeQuickAdd,
} from '@/lib/quick-add-variants'
import { isLikelyEnglish } from '@/lib/text-lang'
import { customerOrderCap, useCart } from '@/lib/cart-context'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import { useProductLabels } from '@/lib/product-labels-context'
import type { ProductWithRelations } from '@/types'
import { bundleSavingsFromProduct } from '@/lib/bundle-savings'
import { INTRO_FREE_SHIPPING_LABEL, introImageAlt, isIntroPackageSlug } from '@/lib/intro-packages'
import { SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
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
  const pricingOpts = useCatalogPricingOpts({
    productId: product.id,
    categoryId: product.category_id,
  })
  const { dispatch, openCart } = useCart()
  const [pickerOpen, setPickerOpen] = useState(false)
  const addLockRef = useRef(false)

  const images = getProductImages(product)
  const primary =
    (images[0] ? getOptimizedImageUrl(images[0]) : null) ??
    (getProductImage(product) ? getOptimizedImageUrl(getProductImage(product)) : null)
  const showcase = findDefaultVariant(product.variants ?? [])
  const priceQuote = getProductStartingPrice(product, Date.now(), pricingOpts)
  const inStock = isProductInStock(product)
  const showcaseStock = showcase ? getVariantStock(showcase) : (product.stock_quantity ?? 0)
  const canQuickAdd = inStock && showcaseStock > 0
  const tone = getProductCardTone(product)
  const metaLine = getProductCardMetaLine(product, categoryOverride)
  const variantPicker = needsVariantPickerBeforeQuickAdd(product)
  const stockedVariants = inStockVariants(product)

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
  const listForShipping =
    priceQuote?.original && priceQuote.original > priceQuote.current
      ? priceQuote.original
      : priceQuote?.current ?? 0
  const shippingNote =
    isIntroPackageSlug(product.slug) && listForShipping >= SHIPPING_FREE_THRESHOLD
      ? INTRO_FREE_SHIPPING_LABEL
      : undefined
  const bundleCopy = bundleSavingsFromProduct(product, priceQuote)
  const savingsLine = bundleCopy.savingsLine
  const bundleTagline =
    bundleCopy.bundleTagline && !bundleCopy.savingsLine ? bundleCopy.bundleTagline : undefined

  function addVariantToCart(variant = showcase) {
    if (!variant || addLockRef.current) return
    const stock = getVariantStock(variant)
    if (stock <= 0) return
    addLockRef.current = true
    const maxQty = customerOrderCap(stock)
    const priceData = getVariantPrice(variant, Date.now(), product.slug, pricingOpts)
    const currentPrice = priceData.current

    dispatch({
      type: 'ADD',
      quantity: 1,
      item: {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        image: getProductImage(product),
        price: currentPrice,
        variantLabel: getVariantLabel(variant),
        maxQuantity: maxQty,
      },
    })
    openCart()
    window.setTimeout(() => {
      addLockRef.current = false
    }, 400)
  }

  function handleQuickAddClick() {
    if (!canQuickAdd) return
    if (variantPicker) {
      setPickerOpen(true)
      return
    }
    addVariantToCart()
  }

  const { title: cardTitle, subtitle: cardSubtitle } = splitProductCardTitle(product.name)

  const card = (
    <BrandProductCard
      name={cardTitle}
      nameSubtitle={cardSubtitle ?? undefined}
      nameLang={isLikelyEnglish(cardTitle) ? 'en' : 'tr'}
      metaLine={metaLine || undefined}
      price={price}
      compareAtPrice={compareAtPrice}
      discountLabel={discountLabel}
      productBadge={productBadge}
      limitedBatchNote={limitedBatchNote}
      savingsLine={savingsLine ?? bundleTagline}
      footnote={footnote}
      outOfStockLabel={!inStock ? labels.outOfStock : undefined}
      imageSrc={primary ?? '/icon.svg'}
      imageAlt={introImageAlt(images[0]) ?? product.name}
      imageFrame={isIntroPackageSlug(product.slug) ? 'square' : 'portrait'}
      shippingNote={shippingNote}
      tone={tone}
      canQuickAdd={canQuickAdd}
      imagePriority={priority}
      presentation={variant}
      productHref={`/urun/${product.slug}`}
      addButtonLabel={`${product.name} sepete ekle`}
      onAdd={handleQuickAddClick}
    />
  )

  const shell =
    variant === 'dark' ? (
      <div className="radius-brand-lg bg-primary p-3">{card}</div>
    ) : (
      card
    )

  return (
    <div className={`brand-ui min-w-0 ${inStock ? '' : 'opacity-90'}`}>
      {shell}
      <QuickAddVariantSheet
        open={pickerOpen}
        product={product}
        variants={stockedVariants}
        onClose={() => setPickerOpen(false)}
        onConfirm={(v) => {
          setPickerOpen(false)
          addVariantToCart(v)
        }}
      />
    </div>
  )
}