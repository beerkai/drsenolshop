'use client'

import Image from 'next/image'
import { Plus } from 'lucide-react'
import PackagePhoto from '@/components/product/PackagePhoto'
import { packageImageSrcSet } from '@/lib/intro-packages'
import { Link } from '@/i18n/navigation'
import type { HomeProductCardModel } from '@/lib/home-product-card-model'
import {
  findDefaultVariant,
  getProductImages,
  getVariantDisplayLabel,
  getVariantPrice,
} from '@/types'
import { getOptimizedImageUrl } from '@/lib/images'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import { MAX_CUSTOMER_ORDER_QTY, customerOrderCap, useCart } from '@/lib/cart-context'
import { getVariantStock } from '@/types'

const toneClass: Record<HomeProductCardModel['tone'], string> = {
  sage: 'surface-card-base',
  lavender: 'surface-card-base',
  sand: 'surface-card-base',
  honey: 'surface-card-base',
}

type Props = Omit<HomeProductCardModel, 'product'> & {
  product: HomeProductCardModel['product']
}

export default function HomeProductCard({
  product,
  slug,
  name,
  nameSubtitle,
  sizeLabel,
  price,
  compareAtPrice,
  discountLabel,
  imageSrc,
  imageAlt,
  shippingNote,
  squareFrame,
  tone,
}: Props) {
  const { dispatch, openCart } = useCart()
  const pricingOpts = useCatalogPricingOpts({
    productId: product.id,
    categoryId: product.category_id,
  })
  const variant = findDefaultVariant(product.variants ?? [])

  function handleAdd(event: React.MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    if (!variant) return
    const stock = getVariantStock(variant)
    if (stock <= 0) return
    const quote = getVariantPrice(variant, Date.now(), product.slug, pricingOpts)
    const images = getProductImages(product)
    const image = images[0] ? getOptimizedImageUrl(images[0]) : null
    const cap = customerOrderCap(stock)
    dispatch({
      type: 'ADD',
      item: {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        image,
        price: quote.current,
        variantLabel: getVariantDisplayLabel(variant),
        maxQuantity: Math.min(cap, MAX_CUSTOMER_ORDER_QTY),
      },
    })
    openCart()
  }

  return (
    <article className="flex flex-col gap-3">
      <div
        className={`product-card-media relative overflow-hidden radius-brand-lg ${toneClass[tone]} ${squareFrame ? 'aspect-square' : 'aspect-[4/5]'}`}
      >
        {discountLabel ? (
          <span className="badge-discount pointer-events-none absolute left-3 top-3 z-[2]">
            {discountLabel}
          </span>
        ) : null}
        <Link
          href={`/urun/${slug}`}
          className="product-card-media__stage block"
          aria-label={name}
        >
          {packageImageSrcSet(imageSrc) ? (
            <PackagePhoto src={imageSrc} alt={imageAlt} sizes="(max-width: 640px) 50vw, 360px" />
          ) : (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="(max-width: 640px) 50vw, 280px"
              className="product-card-photo object-contain p-6"
              style={{ background: 'transparent' }}
            />
          )}
        </Link>
        {variant && getVariantStock(variant) > 0 ? (
          <button
            type="button"
            aria-label="Sepete ekle"
            onClick={handleAdd}
            className="shadow-brand-floating absolute bottom-3 right-3 z-[2] flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest text-primary transition-transform duration-[var(--brand-duration-fast)] hover:scale-105"
          >
            <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="product-card-title font-headline-md text-headline-md text-on-surface">
          <Link href={`/urun/${slug}`} className="hover:text-primary">
            {name}
          </Link>
        </h3>
        {nameSubtitle ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">{nameSubtitle}</p>
        ) : null}
        {sizeLabel ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant">{sizeLabel}</p>
        ) : null}
        <p className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="font-headline-sm text-body-lg font-semibold text-on-surface">{price}</span>
          {compareAtPrice ? (
            <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
              {compareAtPrice}
            </span>
          ) : null}
        </p>
        {shippingNote ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant">{shippingNote}</p>
        ) : null}
      </div>
    </article>
  )
}