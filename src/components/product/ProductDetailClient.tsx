'use client'

// ═══════════════════════════════════════════════════════════════
// Ürün detay — Editorial Minimal (Stitch "Karakovan Çam Balı Detay")
// ─ Sol: galeri slaytı (ana görsel, oklar, küçük resimler) — mobil ve masaüstü
// ─ Sağ: sticky satın alma paneli — künye, fiyat, varyant, adet, CTA
// ─ Sıfır köşe yuvarlaklığı, sıfır gölge, hairline ayraçlar
//
// Sepet mantığı (dispatch payload) DEĞİŞMEDİ.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import { Truck } from 'lucide-react'
import { customerOrderCap, useCart } from '@/lib/cart-context'
import { productDetailDeliveryLineForSelection } from '@/lib/product-shipping-preview'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import { useProductLabels } from '@/lib/product-labels-context'
import type { ProductWithRelations } from '@/types'
import ProductDetailMobile from '@/components/product/ProductDetailMobile'
import ProductPriceRow from '@/components/product/ProductPriceRow'
import type { ShippingConfig } from '@/lib/site-settings'
import { stockScarcityLabel } from '@/lib/campaign'
import { SITE_WHATSAPP_URL } from '@/lib/site-contact'
import { getOptimizedImageUrl } from '@/lib/images'
import { introImageAlt, isIntroPackageSlug, packageImageSrcSet } from '@/lib/intro-packages'
import PackagePhoto from '@/components/product/PackagePhoto'
import { getProductPageHeading } from '@/lib/product-page-heading'
import { useMetaViewContent } from '@/lib/meta/use-meta-view-content'
import { captureMarketingLandingFromBrowser } from '@/lib/meta/marketing-attribution-client'
import { CONSENT_CHANGED_EVENT } from '@/lib/consent'
import { resolveInitialVariantId } from '@/lib/product-variant-deep-link'
import {
  findDefaultVariant,
  getProductImage,
  getProductImagesForVariant,
  getVariantDisplayLabel,
  getVariantLabel,
  getVariantPrice,
  getVariantStock,
  variantSizeGrams,
} from '@/types'

interface ProductDetailClientProps {
  product: ProductWithRelations
  /** Künye şeridi — ileride CMS/ürün alanından */
  provenanceLine?: string
  batchLabel?: string
  shippingConfig?: ShippingConfig
  /** ?variant= / ?vid= derin bağlantısı (sunucu doğrulamalı) */
  initialVariantId?: string | null
}

export default function ProductDetailClient({
  product,
  provenanceLine = "1985'ten beri • Saitabat Köyü / Bursa",
  batchLabel,
  shippingConfig,
  initialVariantId: initialVariantIdProp,
}: ProductDetailClientProps) {
  const { dispatch, openCart, items: cartItems } = useCart()
  const labels = useProductLabels()
  const pricingOpts = useCatalogPricingOpts({
    productId: product.id,
    categoryId: product.category_id,
  })

  const variants = (product.variants ?? []).filter((v) => v.is_active !== false)
  const orderedVariants = useMemo(
    () =>
      [...variants].sort((a, b) => {
        const ag = variantSizeGrams(a)
        const bg = variantSizeGrams(b)
        if (ag !== null && bg !== null && ag !== bg) return ag - bg
        return (a.display_order ?? 999) - (b.display_order ?? 999)
      }),
    [variants]
  )
  const defaultVar = findDefaultVariant(variants)
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(() =>
    resolveInitialVariantId(variants, initialVariantIdProp),
  )
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const thumbStripRef = useRef<HTMLDivElement>(null)

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? defaultVar ?? null
  const priceData = selectedVariant
    ? getVariantPrice(selectedVariant, Date.now(), product.slug, pricingOpts)
    : null
  const basePrice = product.base_price ?? 0
  const currentPrice = priceData?.current ?? (basePrice > 0 ? basePrice : 0)
  const hasDiscount =
    priceData?.original != null &&
    priceData.original > currentPrice &&
    (priceData.discount ?? 0) > 0
  const stock = selectedVariant ? getVariantStock(selectedVariant) : (product.stock_quantity ?? 0)
  const inStock = stock > 0
  const scarcity = stockScarcityLabel(stock, product.low_stock_threshold)
  const limitedNote = product.limited_batch_label?.trim() || null
  const ctaLabel = !inStock ? labels.outOfStock : added ? labels.addedToCart : labels.addToCart
  const mobileCtaLabel = !inStock ? labels.outOfStock : added ? labels.addedToCart : labels.addToCartShort
  const maxQty = inStock ? customerOrderCap(stock) : 1

  useMetaViewContent({
    productId: product.id,
    variantId: selectedVariant?.id ?? null,
    unitPrice: currentPrice,
  })

  useEffect(() => {
    captureMarketingLandingFromBrowser()
    window.addEventListener(CONSENT_CHANGED_EVENT, captureMarketingLandingFromBrowser)
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, captureMarketingLandingFromBrowser)
  }, [product.slug])

  const images = useMemo(
    () => getProductImagesForVariant(product, selectedVariant).map((src) => getOptimizedImageUrl(src)),
    [product, selectedVariant]
  )
  const listUnitPrice =
    priceData?.original && priceData.original > currentPrice ? priceData.original : currentPrice
  const deliveryLine = useMemo(() => {
    return productDetailDeliveryLineForSelection({
      cartItems,
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      slug: product.slug,
      unitPrice: currentPrice,
      listUnitPrice,
      quantity,
      config: shippingConfig,
    })
  }, [
    cartItems,
    product.id,
    product.slug,
    selectedVariant?.id,
    currentPrice,
    listUnitPrice,
    quantity,
    shippingConfig,
  ])
  const squarePack = isIntroPackageSlug(product.slug)

  const categoryName = product.category?.name ?? 'Koleksiyon'
  const categorySlug = product.category?.slug ?? null
  const pageHeading = useMemo(
    () => getProductPageHeading(product, selectedVariant),
    [product, selectedVariant]
  )
  const provenanceEyebrow = product.origin_location?.trim() || 'Saitabat Köyü, Bursa'

  useEffect(() => {
    setActiveImageIndex(0)
  }, [selectedVariantId, images])

  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), Math.max(1, maxQty)))
  }, [maxQty])

  useEffect(() => {
    const strip = thumbStripRef.current
    if (!strip) return
    const active = strip.querySelector<HTMLElement>('[data-thumb-active="true"]')
    active?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [activeImageIndex])

  const imageCount = images.length
  const safeImageIndex = imageCount > 0 ? Math.min(activeImageIndex, imageCount - 1) : 0
  const activeImageSrc = imageCount > 0 ? images[safeImageIndex] : null

  function goPrevImage() {
    setActiveImageIndex((i) => (i <= 0 ? imageCount - 1 : i - 1))
  }

  function goNextImage() {
    setActiveImageIndex((i) => (i >= imageCount - 1 ? 0 : i + 1))
  }

  function handleAddToCart() {
    if (!inStock) return
    dispatch({
      type: 'ADD',
      quantity: Math.min(quantity, maxQty),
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
    setAdded(true)
    openCart()
    setTimeout(() => setAdded(false), 2500)
  }

  return (
    <div className="product-detail-root brand-ui w-full bg-surface">
      <style>{`
          .product-detail-root .pdc-gallery {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--spacing-space-md);
            width: 100%;
            max-width: min(100%, 28rem);
            margin-left: auto;
            margin-right: auto;
          }
          .product-detail-root .pdc-gallery-main {
            position: relative;
            width: 100%;
            aspect-ratio: 1;
            overflow: hidden;
            border: 1px solid var(--color-hairline-light);
            border-radius: var(--brand-radius-lg, 0.75rem);
            background: var(--brand-color-product-photo-matte, var(--brand-color-surface-card-base, #fffaf0));
          }
          .product-detail-root .pdc-gallery-main :is(span) {
            background-color: var(--brand-color-product-photo-matte, var(--brand-color-surface-card-base, #fffaf0)) !important;
          }
          .product-detail-root .pdc-gallery-main .product-card-photo,
          .product-detail-root .pdc-gallery-main img {
            mix-blend-mode: multiply;
            background: transparent !important;
          }
          .product-detail-root .pdc-gallery-main.is-square-pack img,
          .product-detail-root .pdc-gallery-thumb.is-square-pack img {
            padding: 0 !important;
          }
          .product-detail-root .pdc-gallery-nav {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            z-index: 2;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 2.25rem;
            height: 2.25rem;
            border: 1px solid var(--color-hairline-light);
            background: color-mix(in srgb, var(--color-surface-container-lowest) 92%, transparent);
            color: var(--color-on-surface);
            font-size: 1.25rem;
            line-height: 1;
          }
          .product-detail-root .pdc-gallery-nav--prev { left: 0.5rem; }
          .product-detail-root .pdc-gallery-nav--next { right: 0.5rem; }
          .product-detail-root .pdc-gallery-counter {
            position: absolute;
            top: 0.625rem;
            right: 0.625rem;
            z-index: 2;
            padding: 0.25rem 0.5rem;
            font-family: var(--font-dm-sans), 'DM Sans', system-ui, sans-serif;
            font-size: 10px;
            letter-spacing: 0.08em;
            background: #1c392d;
            color: #fdfbf6;
          }
          .product-detail-root .pdc-gallery-thumbs {
            display: flex;
            gap: 0.5rem;
            width: 100%;
            overflow-x: auto;
            padding: 0.25rem 0 0.5rem;
            justify-content: center;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: thin;
          }
          .product-detail-root .pdc-gallery-thumbs::-webkit-scrollbar {
            height: 4px;
          }
          .product-detail-root .pdc-gallery-thumb {
            position: relative;
            flex: 0 0 4rem;
            cursor: pointer;
            padding: 0;
            width: 4rem;
            height: 4rem;
            scroll-snap-align: center;
            overflow: hidden;
            border: 2px solid transparent;
            border-radius: var(--brand-radius-md, 0.5rem);
            background: var(--brand-color-product-photo-matte, var(--brand-color-surface-card-base, #fffaf0));
            transition: border-color 0.2s ease, opacity 0.2s ease;
            opacity: 0.72;
          }
          .product-detail-root .pdc-gallery-thumb img {
            mix-blend-mode: multiply;
          }
          .product-detail-root .pdc-gallery-thumb.is-active {
            border-color: var(--color-honey-amber);
            opacity: 1;
          }
          .product-detail-root .pdc-gallery-thumb:focus-visible {
            outline: 2px solid var(--color-honey-amber);
            outline-offset: 2px;
          }
          .product-detail-root .pdc-purchase-row {
            display: flex;
            flex-direction: column;
            gap: var(--spacing-space-sm);
            padding-top: var(--spacing-space-sm);
          }
          @media (min-width: 40rem) {
            .product-detail-root .pdc-purchase-row {
              flex-direction: row;
              align-items: stretch;
            }
          }
          .product-detail-root .pdc-qty-row {
            display: flex;
            height: 3rem;
            width: 100%;
            flex-shrink: 0;
            align-items: center;
            justify-content: space-between;
            border: 1px solid var(--color-outline);
            border-radius: var(--brand-radius-pill, 9999px);
            background: var(--color-surface-container-lowest);
            padding-left: 0.75rem;
            padding-right: 0.75rem;
          }
          @media (min-width: 40rem) {
            .product-detail-root .pdc-qty-row {
              width: 8rem;
            }
          }
          .product-detail-root .pdc-add-to-cart-btn {
            display: flex;
            width: 100%;
            min-height: 3.25rem;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            gap: var(--spacing-space-sm);
            padding: 0.875rem 1.25rem;
            font-family: var(--font-nav-caps);
            font-size: 0.75rem;
            font-weight: 500;
            letter-spacing: 0.14em;
            text-transform: none;
            border-radius: var(--brand-radius-pill, 9999px);
            transition: background-color 0.2s ease, color 0.2s ease;
          }
          @media (min-width: 40rem) {
            .product-detail-root .pdc-add-to-cart-btn {
              flex: 1;
              min-height: 3rem;
            }
          }
          .product-detail-root .pdc-add-to-cart-btn.is-in-stock {
            background: var(--color-charcoal-pure);
            color: var(--color-surface-container-lowest);
          }
          .product-detail-root .pdc-add-to-cart-btn.is-in-stock:hover {
            background: var(--color-primary-hover);
          }
          .product-detail-root .pdc-add-to-cart-btn.is-disabled {
            cursor: not-allowed;
            background: var(--color-surface-container);
            color: var(--color-on-surface-variant);
          }
          @media (min-width: 64rem) {
            .product-detail-root .pdc-gallery {
              max-width: none;
              align-items: stretch;
            }
            /* Satın alma kutusu mobil brand-ui ağacında; lg'de v2 token'ları. */
            .product-detail-root .pdp-buy {
              --color-surface-container-lowest: #ffffff;
              --color-surface-container-low: #f4f4f2;
              --color-surface-container: #eeeeec;
              --font-headline-lg: var(--font-dm-sans), 'DM Sans', system-ui, sans-serif;
              --text-headline-lg: clamp(1.625rem, 1.1rem + 2vw, 2.25rem);
              --text-headline-lg--line-height: clamp(2.125rem, 1.5rem + 2.2vw, 2.75rem);
              --text-headline-lg--letter-spacing: -0.02em;
              --text-headline-lg--font-weight: 300;
            }
          }
        `}</style>


      <div className="hidden lg:block">
      {/* ── Breadcrumb / durum şeridi ─────────────────────────── */}
      <div className="w-full border-b border-hairline-light bg-surface-container-low">
        <div className="ed-section-inner flex items-center justify-between gap-space-md py-space-sm font-editorial-caption text-editorial-caption uppercase tracking-[0.14em] text-on-surface-variant">
          <nav className="ed-min-w-0 flex items-center gap-space-xs" aria-label="Breadcrumb">
            <Link href="/koleksiyon" className="transition-colors hover:text-on-surface">
              Koleksiyon
            </Link>
            <span aria-hidden>/</span>
            {product.category?.slug ? (
              <>
                <Link
                  href={`/kategori/${product.category.slug}`}
                  className="transition-colors hover:text-on-surface"
                >
                  {categoryName}
                </Link>
                <span aria-hidden>/</span>
              </>
            ) : null}
            <span className="ed-caption-truncate font-medium text-on-surface">{product.name}</span>
          </nav>
        </div>
      </div>

      </div>

      {/* Tek h1 her genişlikte görünür; lg'de sağ sütun, altında mobil akış. */}
      <div className="max-lg:contents ed-section-inner lg:grid lg:grid-cols-12 lg:items-start lg:gap-space-xl lg:py-space-xl lg:pb-space-xl">
      <ProductDetailMobile
        product={product}
        images={images}
        categoryName={categoryName}
        categorySlug={categorySlug}
        provenanceEyebrow={provenanceEyebrow}
        scarcity={scarcity}
        limitedNote={limitedNote}
        orderedVariants={orderedVariants}
        selectedVariant={selectedVariant}
        currentPrice={currentPrice}
        priceData={priceData}
        inStock={inStock}
        maxQty={maxQty}
        ctaLabel={mobileCtaLabel}
        labels={labels}
        shippingConfig={shippingConfig}
        deliveryLine={deliveryLine}
        handlers={{
          selectedVariantId,
          onSelectVariant: setSelectedVariantId,
          quantity,
          onQuantityChange: setQuantity,
          activeImageIndex,
          onActiveImageIndexChange: setActiveImageIndex,
          onAddToCart: handleAddToCart,
        }}
        title={
          <div className="pdp-buy max-lg:contents lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:min-w-0 lg:self-start lg:sticky lg:top-[calc(var(--header-h,var(--editorial-header-stack))+0.75rem)]">
            <div className="max-lg:contents lg:flex lg:flex-col lg:gap-space-md lg:border lg:border-hairline-light lg:bg-surface-container-lowest lg:p-space-xl">
              <div className="hidden items-center justify-between gap-space-sm lg:flex">
                <span className="ed-caption-truncate font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-on-surface-variant">
                  {provenanceLine}
                </span>
                {product.badge ? (
                  <span className="inline-flex shrink-0 items-center gap-1 bg-surface-container px-2 py-0.5 font-label-spec text-[10px] uppercase text-charcoal-pure">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-honey-amber" />
                    {product.badge}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1">
                <h1
                  lang={pageHeading.titleLang}
                  className="m-0 font-headline-lg text-headline-lg leading-tight text-primary lg:text-charcoal-pure"
                >
                  {pageHeading.title}
                </h1>
                {pageHeading.subtitle ? (
                  <p className="m-0 font-body-sm text-body-sm text-on-surface-variant">
                    {pageHeading.subtitle}
                  </p>
                ) : null}
              </div>

              <div className="hidden lg:flex lg:flex-col lg:gap-space-md">
              <div className="flex flex-wrap items-end gap-x-space-sm gap-y-1 pt-space-xs">
                <ProductPriceRow
                  price={
                    currentPrice > 0
                      ? {
                          current: currentPrice,
                          original:
                            priceData?.original && priceData.original > priceData.current
                              ? priceData.original
                              : null,
                          discount: priceData?.discount ?? 0,
                          campaignLabel: priceData?.campaignLabel ?? null,
                        }
                      : null
                  }
                  size="card"
                  isSetBundle={priceData?.isSetBundle}
                  separatePurchaseTotal={priceData?.separatePurchaseTotal}
                />
                <span className="font-editorial-caption text-editorial-caption uppercase text-on-surface-variant">
                  KDV Dahil
                </span>
              </div>

              {scarcity ? (
                <p className="font-label-spec text-[11px] uppercase tracking-[0.12em] text-on-surface">
                  {scarcity}
                </p>
              ) : null}
              {limitedNote ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">{limitedNote}</p>
              ) : null}

              {/* Varyant seçimi */}
              {variants.length > 1 ? (
                <div className="flex flex-col gap-space-xs pt-space-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-nav-caps text-nav-caps uppercase tracking-widest text-on-surface">
                      {labels.variantHeading}
                    </span>
                    {labels.variantNote.trim() ? (
                      <span className="font-label-spec text-[11px] text-on-surface-variant">
                        {labels.variantNote.trim()}
                      </span>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-3 gap-space-xs">
                    {orderedVariants.map((v) => {
                      const active = v.id === selectedVariant?.id
                      const vStock = getVariantStock(v)
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariantId(v.id)
                            setQuantity(1)
                          }}
                          disabled={vStock <= 0}
                          aria-pressed={active}
                          className={`flex flex-col items-center p-space-sm text-center transition-colors ${
                            active
                              ? 'bg-charcoal-pure text-surface-container-lowest'
                              : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                          } ${vStock <= 0 ? 'cursor-not-allowed opacity-40' : ''}`}
                        >
                          <span className="font-headline-sm text-headline-sm">
                            {getVariantDisplayLabel(v)}
                          </span>
                          {vStock <= 0 ? (
                            <span
                              className={`font-label-spec text-[10px] ${
                                active ? 'text-on-primary' : 'text-on-surface-variant'
                              }`}
                            >
                              {labels.outOfStock}
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : null}

              <div className="pdc-purchase-row">
                <div className="pdc-qty-row">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Adedi azalt"
                    className="p-1 text-on-surface transition-colors hover:text-honey-amber"
                  >
                    −
                  </button>
                  <span className="font-price-tag text-price-tag text-on-surface">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={!inStock || quantity >= maxQty}
                    aria-label="Adedi artır"
                    className="p-1 text-on-surface transition-colors hover:text-honey-amber disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={`pdc-add-to-cart-btn ${inStock ? 'is-in-stock' : 'is-disabled'}`}
                >
                  {ctaLabel}
                </button>
              </div>

              <a
                href={SITE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body-sm text-body-sm text-on-surface-variant underline decoration-honey-amber underline-offset-4"
              >
                WhatsApp ile sorun
              </a>

              <p className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
                <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                <span>{deliveryLine}</span>
              </p>
              </div>
            </div>
          </div>
        }
      />

          <div className="hidden lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:block lg:min-w-0">
            {images.length > 0 ? (
              <>
                <div className="pdc-gallery" aria-label="Ürün görselleri">
                  <div className={`pdc-gallery-main${squarePack ? ' is-square-pack' : ''}`}>
                    {activeImageSrc ? (
                      packageImageSrcSet(activeImageSrc) ? (
                        <PackagePhoto
                          key={`${selectedVariantId ?? 'default'}-${safeImageIndex}-${activeImageSrc}`}
                          src={activeImageSrc}
                          alt={introImageAlt(activeImageSrc) ?? `${product.name} — görsel ${safeImageIndex + 1}`}
                          sizes="(max-width: 64rem) 90vw, 28rem"
                          priority={safeImageIndex === 0}
                        />
                      ) : (
                      <Image
                        key={`${selectedVariantId ?? 'default'}-${safeImageIndex}-${activeImageSrc}`}
                        src={activeImageSrc}
                        alt={`${product.name} — görsel ${safeImageIndex + 1}`}
                        fill
                        priority={safeImageIndex === 0}
                        sizes="(max-width: 64rem) 90vw, 55vw"
                        className="product-card-photo object-contain p-space-md"
                        style={{ background: 'transparent' }}
                      />
                      )
                    ) : null}
                    {hasDiscount ? (
                      <span className="badge-discount absolute left-3 top-3 z-[2]">
                        {`-%${priceData!.discount}`}
                      </span>
                    ) : null}
                    {imageCount > 1 ? (
                      <>
                        <span className="pdc-gallery-counter" aria-live="polite">
                          {safeImageIndex + 1} / {imageCount}
                        </span>
                        <button
                          type="button"
                          className="pdc-gallery-nav pdc-gallery-nav--prev"
                          onClick={goPrevImage}
                          aria-label="Önceki görsel"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="pdc-gallery-nav pdc-gallery-nav--next"
                          onClick={goNextImage}
                          aria-label="Sonraki görsel"
                        >
                          ›
                        </button>
                      </>
                    ) : null}
                    {safeImageIndex === 0 && batchLabel ? (
                      <span className="absolute bottom-3 left-3 z-[2] bg-charcoal-pure/80 px-2 py-1 font-label-spec text-[10px] uppercase tracking-widest text-surface-container-lowest">
                        {batchLabel}
                      </span>
                    ) : null}
                  </div>

                  {imageCount > 1 ? (
                    <div
                      ref={thumbStripRef}
                      className="pdc-gallery-thumbs"
                      role="tablist"
                      aria-label="Görsel seçimi"
                    >
                      {images.map((src, i) => (
                        <button
                          key={`thumb-${src}-${i}`}
                          type="button"
                          role="tab"
                          aria-selected={i === safeImageIndex}
                          aria-label={`Görsel ${i + 1}`}
                          data-thumb-active={i === safeImageIndex ? 'true' : 'false'}
                          className={`pdc-gallery-thumb ${i === safeImageIndex ? 'is-active' : ''}${squarePack ? ' is-square-pack' : ''}`}
                          onClick={() => setActiveImageIndex(i)}
                        >
                          {packageImageSrcSet(src) ? (
                            <PackagePhoto
                              src={src}
                              alt=""
                              sizes="64px"
                            />
                          ) : (
                          <Image
                            src={src}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-contain p-1"
                          />
                          )}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="aspect-[4/5] w-full border border-hairline-light bg-surface-container-low" />
            )}
          </div>
      </div>
    </div>
  )
}
