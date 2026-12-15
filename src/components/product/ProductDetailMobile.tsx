'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import { Source_Serif_4 } from 'next/font/google'
import { ArrowLeft, ShoppingBag, Truck } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import Accordion from '@/components/brand-ui/Accordion'
import Button from '@/components/brand-ui/Button'
import QuantityStepper from '@/components/brand-ui/QuantityStepper'
import SizeChips from '@/components/brand-ui/SizeChips'
import ProductPriceRow from '@/components/product/ProductPriceRow'
import { PRODUCT_ANALYSIS_LINK_SLUGS } from '@/lib/cms/product-labels'
import { formatPricePer100g } from '@/lib/format'
import type { ProductLabels } from '@/lib/cms/product-labels'
import { productDetailDeliveryLine, productDetailShippingAccordionText } from '@/lib/shipping-copy'
import type { ShippingConfig } from '@/lib/site-settings'
import type { PriceQuote } from '@/lib/campaign'
import type { ProductVariant, ProductWithRelations } from '@/types'
import { getVariantDisplayLabel, getVariantStock, variantSizeGrams } from '@/types'

const displaySerif = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif-4',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  preload: false,
})

export type ProductDetailMobileHandlers = {
  selectedVariantId: string | null
  onSelectVariant: (id: string) => void
  quantity: number
  onQuantityChange: (q: number) => void
  activeImageIndex: number
  onActiveImageIndexChange: (i: number) => void
  onAddToCart: () => void
}

type Props = {
  product: ProductWithRelations
  images: string[]
  categoryName: string
  categorySlug: string | null
  heroBlurb: string | null
  provenanceEyebrow: string
  orderedVariants: ProductVariant[]
  selectedVariant: ProductVariant | null
  currentPrice: number
  priceData: PriceQuote | null
  inStock: boolean
  maxQty: number
  ctaLabel: string
  labels: ProductLabels
  shippingConfig?: Partial<ShippingConfig>
  handlers: ProductDetailMobileHandlers
}

export default function ProductDetailMobile({
  product,
  images,
  categoryName,
  categorySlug,
  heroBlurb,
  provenanceEyebrow,
  orderedVariants,
  selectedVariant,
  currentPrice,
  priceData,
  inStock,
  maxQty,
  ctaLabel,
  labels,
  shippingConfig,
  handlers,
}: Props) {
  const {
    selectedVariantId,
    onSelectVariant,
    quantity,
    onQuantityChange,
    activeImageIndex,
    onActiveImageIndexChange,
    onAddToCart,
  } = handlers

  const purchaseCtaRef = useRef<HTMLDivElement>(null)
  const [stickyBarVisible, setStickyBarVisible] = useState(false)
  const galleryId = useId()
  const imageCount = images.length
  const safeIndex = imageCount > 0 ? Math.min(activeImageIndex, imageCount - 1) : 0
  const activeSrc = imageCount > 0 ? images[safeIndex] : null

  const grams = selectedVariant ? variantSizeGrams(selectedVariant) : null
  const unitPer100 =
    grams && currentPrice > 0 ? formatPricePer100g(currentPrice, grams) : null

  const pricePayload =
    currentPrice > 0
      ? {
          current: currentPrice,
          original:
            priceData?.original && priceData.original > priceData.current ? priceData.original : null,
          discount: priceData?.discount ?? 0,
          campaignLabel: priceData?.campaignLabel ?? null,
        }
      : null

  const hasDiscount =
    pricePayload?.original != null &&
    pricePayload.original > pricePayload.current &&
    pricePayload.discount > 0

  const sizeOptions = orderedVariants.map((v) => ({
    id: v.id,
    label: getVariantDisplayLabel(v),
    disabled: getVariantStock(v) <= 0,
  }))

  const showAnalysisLink = PRODUCT_ANALYSIS_LINK_SLUGS.has(product.slug)
  const shippingAccordionBody = productDetailShippingAccordionText(shippingConfig)
  const deliveryLine = productDetailDeliveryLine(shippingConfig)

  const backHref = categorySlug ? `/kategori/${categorySlug}` : '/koleksiyon'

  useEffect(() => {
    const el = purchaseCtaRef.current
    if (!el) return

    const desktop = window.matchMedia('(min-width: 64rem)')
    const syncDesktop = () => {
      if (desktop.matches) setStickyBarVisible(false)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (desktop.matches) return
        if (entry.isIntersecting) {
          setStickyBarVisible(false)
          return
        }
        setStickyBarVisible(entry.boundingClientRect.top < 0)
      },
      { threshold: 0 },
    )

    observer.observe(el)
    desktop.addEventListener('change', syncDesktop)
    syncDesktop()

    return () => {
      observer.disconnect()
      desktop.removeEventListener('change', syncDesktop)
    }
  }, [purchaseCtaRef, product.id])

  return (
    <div
      className={`brand-ui pb-[calc(var(--editorial-mobile-nav-height)+1rem+env(safe-area-inset-bottom,0px))] lg:hidden ${displaySerif.variable}`}
      data-brand-preview="drsenol"
    >
      <style>{`
        .pdm-gallery-main {
          position: relative;
          width: 100%;
          max-height: min(36vh, 280px);
          aspect-ratio: 5 / 4;
          overflow: hidden;
          border-radius: var(--brand-radius-xl, 0.75rem);
          background: var(--brand-color-surface-card-sand, #f0ebe3);
        }
        .pdm-sticky-bar {
          position: fixed;
          left: 0;
          right: 0;
          bottom: calc(var(--editorial-mobile-nav-height) + env(safe-area-inset-bottom, 0px));
          z-index: 45;
          transform: translateY(110%);
          pointer-events: none;
          transition: transform 0.28s ease;
          border-top: 1px solid var(--brand-color-outline);
          background: color-mix(in srgb, var(--brand-color-surface) 97%, transparent);
          backdrop-filter: blur(12px);
          padding: 10px var(--spacing-margin, 1rem);
          box-shadow: var(--brand-shadow-floating);
        }
        .pdm-sticky-bar.is-visible {
          transform: translateY(0);
          pointer-events: auto;
        }
      `}</style>

      <nav
        className="mb-3 flex items-center gap-2 px-responsive font-body-sm text-body-sm text-on-surface-variant"
        aria-label="Ürün konumu"
      >
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-on-surface"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          <span className="sr-only">Geri</span>
        </Link>
        <span aria-hidden className="text-on-surface-variant">
          /
        </span>
        <Link href={backHref} className="hover:text-on-surface">
          {categoryName}
        </Link>
        <span aria-hidden>/</span>
        <span className="ed-caption-truncate font-medium text-on-surface">{product.name}</span>
      </nav>

      <div className="px-responsive flex flex-col gap-5 pb-4">
        {imageCount > 0 ? (
          <div className="pdm-gallery-main" aria-roledescription="carousel" aria-label="Ürün görselleri">
            {activeSrc ? (
              <Image
                key={`${selectedVariantId ?? 'base'}-${safeIndex}-${activeSrc}`}
                src={activeSrc}
                alt={`${product.name} — görsel ${safeIndex + 1}`}
                fill
                priority={safeIndex === 0}
                sizes="(max-width: 64rem) 92vw, 380px"
                className="object-contain p-4"
              />
            ) : null}
            {hasDiscount ? (
              <span className="badge-discount absolute left-3 top-3 z-[2] rounded-md px-2 py-1 font-label-spec text-[11px] font-medium">
                -%{pricePayload!.discount}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="pdm-gallery-main" />
        )}

        {imageCount > 1 ? (
          <div
            className="flex justify-center gap-1.5"
            role="tablist"
            aria-label="Görsel seçimi"
          >
            {images.map((_, i) => (
              <button
                key={`${galleryId}-dot-${i}`}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`Görsel ${i + 1}`}
                onClick={() => onActiveImageIndexChange(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === safeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-[var(--brand-color-outline)]'
                }`}
              />
            ))}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <p className="font-nav-caps text-editorial-caption uppercase tracking-[0.14em] text-accent">
            <span className="mr-2 inline-block h-px w-6 align-middle bg-accent" aria-hidden />
            {provenanceEyebrow}
          </p>
          <h1 className="font-headline-lg text-headline-lg leading-tight text-primary">
            {product.name}
          </h1>
          {heroBlurb ? (
            <p className="font-body-md text-body-md text-on-surface-variant">{heroBlurb}</p>
          ) : null}
        </div>

        <ProductPriceRow
          price={pricePayload}
          size="card"
          layout="productDetail"
          unitPricePer100g={unitPer100}
          showDiscountBadge={false}
          isSetBundle={priceData?.isSetBundle}
          separatePurchaseTotal={priceData?.separatePurchaseTotal}
        />

        {sizeOptions.length > 1 && selectedVariantId ? (
          <SizeChips
            options={sizeOptions}
            value={selectedVariantId}
            onChange={(id) => {
              onSelectVariant(id)
              onQuantityChange(1)
            }}
            name={labels.variantHeading}
          />
        ) : null}

        <div ref={purchaseCtaRef} className="flex items-center gap-3">
          <QuantityStepper
            value={quantity}
            min={1}
            max={maxQty}
            onChange={onQuantityChange}
          />
          <Button
            type="button"
            variant="primary"
            className="min-h-11 flex-1"
            disabled={!inStock}
            onClick={onAddToCart}
            trailingIcon={<ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
          >
            {ctaLabel}
          </Button>
        </div>

        <p className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
          <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{deliveryLine}</span>
        </p>

        {showAnalysisLink ? (
          <p className="font-body-sm text-body-sm">
            <Link
              href="/analizler"
              className="text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4"
            >
              {labels.analysisListLink}
            </Link>
          </p>
        ) : null}

        <Accordion
          items={[
            {
              id: 'storage',
              title: labels.accordionStorageTitle,
              content: labels.accordionStorageBody,
            },
            {
              id: 'shipping',
              title: labels.accordionShippingTitle,
              content: (
                <>
                  <p>{shippingAccordionBody}</p>
                  <p className="mt-3">
                    <Link
                      href="/kargo-teslimat"
                      className="text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4"
                    >
                      Kargo ve teslimat
                    </Link>
                    {' · '}
                    <Link
                      href="/iade-degisim"
                      className="text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4"
                    >
                      İade ve değişim
                    </Link>
                  </p>
                </>
              ),
            },
          ]}
        />
      </div>

      <div
        className={`pdm-sticky-bar ${stickyBarVisible ? 'is-visible' : ''}`}
        role="region"
        aria-label="Hızlı satın alma"
        aria-hidden={!stickyBarVisible}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <QuantityStepper value={quantity} min={1} max={maxQty} onChange={onQuantityChange} />
          <Button
            type="button"
            variant="primary"
            className="min-h-11 flex-1"
            disabled={!inStock}
            onClick={onAddToCart}
          >
            {labels.addToCartShort}
          </Button>
        </div>
      </div>
    </div>
  )
}