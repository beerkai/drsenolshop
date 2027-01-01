'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import PackagePhoto from '@/components/product/PackagePhoto'
import { introImageAlt, isIntroPackageSlug, packageImageSrcSet } from '@/lib/intro-packages'
import { ArrowLeft, ShoppingBag, Truck } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import Accordion from '@/components/brand-ui/Accordion'
import Button from '@/components/brand-ui/Button'
import QuantityStepper from '@/components/brand-ui/QuantityStepper'
import SizeChips from '@/components/brand-ui/SizeChips'
import ProductPriceRow from '@/components/product/ProductPriceRow'
import ArchiveReportCitation from '@/components/analizler/ArchiveReportCitation'
import { PRODUCT_ANALYSIS_LINK_SLUGS } from '@/lib/cms/product-labels'
import { formatPricePer100g } from '@/lib/format'
import type { ProductLabels } from '@/lib/cms/product-labels'
import { productStorageAccordionContent } from '@/lib/product-detail-accordion'
import { productDetailShippingAccordionText } from '@/lib/shipping-copy'
import { SITE_WHATSAPP_URL } from '@/lib/site-contact'
import type { ShippingConfig } from '@/lib/site-settings'
import type { PriceQuote } from '@/lib/campaign'
import { formatPrice, getVariantDisplayLabel, getVariantStock, variantSizeGrams } from '@/types'
import type { ProductVariant, ProductWithRelations } from '@/types'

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
  provenanceEyebrow: string
  orderedVariants: ProductVariant[]
  selectedVariant: ProductVariant | null
  currentPrice: number
  priceData: PriceQuote | null
  inStock: boolean
  maxQty: number
  ctaLabel: string
  scarcity: string | null
  limitedNote: string | null
  labels: ProductLabels
  shippingConfig?: Partial<ShippingConfig>
  /** Sepet + seçili satıra göre güncellenir */
  deliveryLine: string
  handlers: ProductDetailMobileHandlers
  /** Tek h1. lg altında akışta, lg üstünde masaüstü kartın ızgara hücresinde. */
  title: ReactNode
}

/** Header yüksekliği SiteHeader'daki StorefrontHeaderHeight (--header-h) ile ölçülür.
 *  Spacer henüz o değere yetişmediyse ürün gövdesine ek boşluk bırakır. */
function useBelowFixedHeaderGap(gapPx = 12): void {
  useEffect(() => {
    const header =
      document.querySelector<HTMLElement>('[data-brand-preview="drsenol"] > header') ??
      document.querySelector<HTMLElement>('header.fixed')
    const spacer = document.querySelector<HTMLElement>('.ed-header-spacer')
    if (!header) return

    const sync = () => {
      const fromVar = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
      )
      const headerH =
        Number.isFinite(fromVar) && fromVar > 0 ? fromVar : header.getBoundingClientRect().height
      const spacerH = spacer?.getBoundingClientRect().height ?? 0
      const pad = Math.max(0, headerH + gapPx - spacerH)
      document.documentElement.style.setProperty('--pdm-below-header-pad', `${pad}px`)
    }

    const ro = new ResizeObserver(sync)
    ro.observe(header)
    if (spacer) ro.observe(spacer)
    window.addEventListener('resize', sync, { passive: true })
    sync()

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', sync)
      document.documentElement.style.removeProperty('--pdm-below-header-pad')
    }
  }, [gapPx])
}

function useCookieBannerOpen(): boolean {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const read = () => setOpen(document.documentElement.dataset.cookieBanner === '1')
    read()
    const obs = new MutationObserver(read)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cookie-banner'] })
    return () => obs.disconnect()
  }, [])

  return open
}

export default function ProductDetailMobile({
  product,
  images,
  categoryName,
  categorySlug,
  provenanceEyebrow,
  orderedVariants,
  selectedVariant,
  currentPrice,
  priceData,
  inStock,
  maxQty,
  ctaLabel,
  scarcity,
  limitedNote,
  labels,
  shippingConfig,
  deliveryLine,
  handlers,
  title,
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
  const galleryTrackRef = useRef<HTMLDivElement>(null)
  const galleryScrollRaf = useRef<number | null>(null)
  const [stickyBarVisible, setStickyBarVisible] = useState(false)
  const cookieBannerOpen = useCookieBannerOpen()
  useBelowFixedHeaderGap(12)
  const galleryId = useId()
  const imageCount = images.length
  const safeIndex = imageCount > 0 ? Math.min(activeImageIndex, imageCount - 1) : 0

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
  const storageAccordion = productStorageAccordionContent(product, labels)

  const stickyGram =
    selectedVariant ? getVariantDisplayLabel(selectedVariant) : null
  const stickyPrice = currentPrice > 0 ? formatPrice(currentPrice) : ''

  const backHref = categorySlug ? `/kategori/${categorySlug}` : '/koleksiyon'
  const showSticky = stickyBarVisible && !cookieBannerOpen

  const accordionItems = [
    ...(storageAccordion
      ? [
          {
            id: 'storage',
            title: storageAccordion.title,
            content: storageAccordion.content,
          },
        ]
      : []),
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
  ]

  const scrollGalleryToIndex = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const el = galleryTrackRef.current
    if (!el || imageCount <= 1) return
    const clamped = Math.max(0, Math.min(index, imageCount - 1))
    const left = clamped * el.clientWidth
    el.scrollTo({ left, behavior })
  }

  useEffect(() => {
    const el = galleryTrackRef.current
    if (!el || imageCount <= 1) return

    const syncIndexFromScroll = () => {
      if (galleryScrollRaf.current != null) return
      galleryScrollRaf.current = window.requestAnimationFrame(() => {
        galleryScrollRaf.current = null
        if (!el) return
        const width = el.clientWidth
        if (width <= 0) return
        const next = Math.max(0, Math.min(imageCount - 1, Math.round(el.scrollLeft / width)))
        if (next !== safeIndex) onActiveImageIndexChange(next)
      })
    }

    el.addEventListener('scroll', syncIndexFromScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', syncIndexFromScroll)
      if (galleryScrollRaf.current != null) {
        window.cancelAnimationFrame(galleryScrollRaf.current)
        galleryScrollRaf.current = null
      }
    }
  }, [imageCount, safeIndex, onActiveImageIndexChange])

  useEffect(() => {
    scrollGalleryToIndex(safeIndex, 'instant')
    // Yalnızca varyant / görsel listesi değişince konumu sıfırla (scroll handler döngüsü yok)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariantId, images])

  useEffect(() => {
    const el = galleryTrackRef.current
    if (!el) return
    const ro = new ResizeObserver(() => scrollGalleryToIndex(safeIndex, 'instant'))
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex])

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
  }, [product.id])

  return (
    <div
      className="pdm-root brand-ui pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:contents"
      data-brand-preview="drsenol"
    >
      <style>{`
        .pdm-root {
          padding-top: var(
            --pdm-below-header-pad,
            max(
              12px,
              calc(
                var(--header-h, var(--editorial-header-stack-mobile)) + 12px -
                  var(--editorial-header-stack-mobile)
              )
            )
          );
        }
        .pdm-gallery-shell {
          position: relative;
          width: 100%;
          max-height: min(42vh, 280px);
          aspect-ratio: 1 / 1;
          border-radius: var(--brand-radius-xl, 0.75rem);
          background: var(--brand-color-product-photo-matte, var(--brand-color-surface-card-base, #fffaf0));
          overflow: hidden;
          /* Yüzde yükseklik + scroll track için net kutu (aspect-ratio tek başına yetmiyor). */
          contain: layout style;
        }
        .pdm-gallery-shell.is-square-pack {
          max-height: none;
        }
        .pdm-gallery-track {
          position: absolute;
          inset: 0;
          display: flex;
          flex-wrap: nowrap;
          align-items: stretch;
          min-height: 0;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          overscroll-behavior-x: contain;
          touch-action: pan-x pan-y;
        }
        .pdm-gallery-track::-webkit-scrollbar {
          display: none;
        }
        .pdm-gallery-slide {
          position: relative;
          flex: 0 0 100%;
          width: 100%;
          min-width: 0;
          min-height: 0;
          align-self: stretch;
          scroll-snap-align: start;
          scroll-snap-stop: always;
        }
        .pdm-gallery-slide img {
          object-fit: contain;
          object-position: center center;
          mix-blend-mode: multiply;
          padding: 0.35rem !important;
          transform: scale(1.08);
          transform-origin: center center;
        }
        .pdm-gallery-shell.is-square-pack .pdm-gallery-slide img {
          padding: 0 !important;
          transform: none;
        }
        .pdm-sticky-bar {
          position: fixed;
          left: 0;
          right: 0;
          bottom: env(safe-area-inset-bottom, 0px);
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
        .pdm-breadcrumb-name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        .pdm-sticky-qty button {
          width: 2rem;
          height: 2rem;
        }
        .pdm-sticky-qty span {
          min-width: 1.5rem;
          font-size: 0.875rem;
        }
      `}</style>

      <nav className="mb-1 flex min-w-0 items-center px-responsive lg:hidden" aria-label="Ürün konumu">
        <Link
          href={backHref}
          className="inline-flex h-10 items-center gap-1.5 text-on-surface"
          aria-label={`${categoryName} kategorisine dön`}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          <span className="font-body-sm text-body-sm">Geri</span>
        </Link>
      </nav>

      <div className="px-responsive flex flex-col gap-2.5 pb-3 lg:contents">
        <div className="flex flex-col gap-2.5 lg:hidden">
          {imageCount > 0 ? (
            <div
              className={`pdm-gallery-shell${isIntroPackageSlug(product.slug) ? ' is-square-pack' : ''}`}
            >
              <div
                ref={galleryTrackRef}
                className="pdm-gallery-track"
                aria-roledescription="carousel"
                aria-label="Ürün görselleri"
              >
                {images.map((src, i) => (
                  <div
                    key={`${selectedVariantId ?? 'base'}-${i}-${src}`}
                    className="pdm-gallery-slide"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Görsel ${i + 1} / ${imageCount}`}
                    aria-hidden={i !== safeIndex}
                  >
                    {packageImageSrcSet(src) ? (
                      <PackagePhoto
                        src={src}
                        alt={introImageAlt(src) ?? `${product.name} — görsel ${i + 1}`}
                        sizes="(max-width: 64rem) 92vw, 380px"
                        priority={i === 0}
                      />
                    ) : (
                      <Image
                        src={src}
                        alt={`${product.name} — görsel ${i + 1}`}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 64rem) 92vw, 380px"
                        className="object-contain"
                      />
                    )}
                  </div>
                ))}
              </div>
              {hasDiscount ? (
                <span className="badge-discount pointer-events-none absolute left-3 top-3 z-[2]">
                  {`-%${pricePayload!.discount}`}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="pdm-gallery-shell" />
          )}

          {imageCount > 1 ? (
            <div className="flex justify-center gap-1.5" role="tablist" aria-label="Görsel seçimi">
              {images.map((_, i) => (
                <button
                  key={`${galleryId}-dot-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === safeIndex}
                  aria-label={`Görsel ${i + 1}`}
                  onClick={() => {
                    onActiveImageIndexChange(i)
                    scrollGalleryToIndex(i)
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    i === safeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-[var(--brand-color-outline)]'
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5 lg:contents">
          <p className="font-body-sm text-body-sm text-on-surface-variant lg:hidden" lang="tr">
            <span className="mr-2 inline-block h-px w-5 align-middle bg-accent" aria-hidden />
            {provenanceEyebrow}
          </p>
          {title}
        </div>

        <div className="flex flex-col gap-2.5 lg:hidden">

        <div className="flex w-full flex-col gap-1">
          <div className="flex items-start justify-between gap-3">
            <ProductPriceRow
              price={pricePayload}
              size="card"
              layout="stack"
              showDiscountBadge={false}
              isSetBundle={priceData?.isSetBundle}
              separatePurchaseTotal={priceData?.separatePurchaseTotal}
            />
            <span className="shrink-0 pt-0.5 font-editorial-caption text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
              KDV dahil
            </span>
          </div>
          {unitPer100 ? (
            <p className="m-0 font-body-sm text-body-sm tabular-nums text-on-surface-variant">{unitPer100}</p>
          ) : null}
        </div>

        {sizeOptions.length > 1 && selectedVariantId ? (
          <SizeChips
            options={sizeOptions}
            value={selectedVariantId}
            onChange={(id) => {
              onSelectVariant(id)
              onQuantityChange(1)
            }}
            name="Gramaj"
          />
        ) : null}

        <div ref={purchaseCtaRef} className="flex items-center gap-2.5">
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

        <div className="flex flex-col gap-1 font-body-sm text-body-sm text-on-surface-variant">
          {scarcity ? (
            <p className="font-label-spec text-[10px] uppercase tracking-[0.1em] text-on-surface">
              {scarcity}
            </p>
          ) : null}
          {limitedNote ? <p>{limitedNote}</p> : null}
          {showAnalysisLink ? (
            <ArchiveReportCitation
              slug={product.slug}
              className="font-body-sm text-body-sm text-on-surface"
              linkClassName="text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4"
            />
          ) : null}
          <a
            href={SITE_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4"
          >
            WhatsApp ile sorun
          </a>
        </div>

        <Accordion items={accordionItems} />

        <p className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
          <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{deliveryLine}</span>
        </p>
        </div>
      </div>

      <div
        className={`pdm-sticky-bar lg:hidden ${showSticky ? 'is-visible' : ''}`}
        role="region"
        aria-label="Hızlı satın alma"
        aria-hidden={!showSticky}
      >
        <div className="mx-auto flex max-w-lg items-center gap-1.5">
          <div className="min-w-0 flex-1">
            {stickyGram ? (
              <span className="block font-editorial-caption text-[10px] uppercase tracking-wide text-on-surface-variant">
                {stickyGram}
              </span>
            ) : null}
            {stickyPrice ? (
              <span className="block font-body-sm text-body-sm font-medium tabular-nums text-on-surface whitespace-nowrap">
                {stickyPrice}
              </span>
            ) : null}
          </div>
          <QuantityStepper
            value={quantity}
            min={1}
            max={maxQty}
            onChange={onQuantityChange}
            className="pdm-sticky-qty shrink-0"
          />
          <Button
            type="button"
            variant="primary"
            className="min-h-10 shrink-0 px-3 text-sm"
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