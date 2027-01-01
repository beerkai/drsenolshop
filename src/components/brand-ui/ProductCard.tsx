import Image from 'next/image'
import { Plus } from 'lucide-react'
import PackagePhoto from '@/components/product/PackagePhoto'
import { packageImageSrcSet } from '@/lib/intro-packages'
import { Link } from '@/i18n/navigation'
import type { ProductCardTone } from './types'

const toneClass: Record<ProductCardTone, string> = {
  sage: 'surface-card-base',
  lavender: 'surface-card-base',
  sand: 'surface-card-base',
  honey: 'surface-card-base',
}

export type BrandProductCardProps = {
  name: string
  /** `Ad | Açıklama` ayrımından gelen tek satır alt başlık */
  nameSubtitle?: string
  /** Kategori · gramaj — nötr alt satır */
  metaLine?: string
  price: string
  compareAtPrice?: string
  discountLabel?: string
  /** DB ürün rozeti (kampanya rozeti değil) */
  productBadge?: string
  limitedBatchNote?: string
  /** Set ürün: ayrı ayrı alsanız … */
  savingsLine?: string
  /** Tanışma paketi — "Ücretsiz kargo" */
  shippingNote?: string
  /** Kare fotoğrafı kırpmadan göstermek için */
  imageFrame?: 'portrait' | 'square'
  /** Vitrin dışı küçük etiket (ör. Yeni) */
  footnote?: string
  outOfStockLabel?: string
  imageSrc: string
  imageAlt: string
  tone?: ProductCardTone
  onAdd?: () => void
  addButtonLabel?: string
  canQuickAdd?: boolean
  imagePriority?: boolean
  presentation?: 'light' | 'dark'
  className?: string
  productHref?: string
  nameLang?: 'en' | 'tr'
}

export default function ProductCard({
  name,
  nameSubtitle,
  metaLine,
  price,
  compareAtPrice,
  discountLabel,
  productBadge,
  limitedBatchNote,
  savingsLine,
  shippingNote,
  imageFrame = 'portrait',
  footnote,
  outOfStockLabel,
  imageSrc,
  imageAlt,
  tone = 'sand',
  onAdd,
  addButtonLabel = 'Sepete ekle',
  canQuickAdd = false,
  imagePriority = false,
  presentation = 'light',
  className = '',
  productHref,
  nameLang,
}: BrandProductCardProps) {
  const isDark = presentation === 'dark'
  const titleClass = isDark
    ? 'font-headline-md text-headline-md text-surface-container-lowest'
    : 'font-headline-md text-headline-md text-on-surface'
  const metaClass = isDark
    ? 'font-body-sm text-body-sm text-surface-dim'
    : 'font-body-sm text-body-sm text-on-surface-variant'
  const priceClass = isDark
    ? 'font-headline-sm text-body-lg font-semibold text-surface-container-lowest'
    : 'font-headline-sm text-body-lg font-semibold text-on-surface'
  const noteClass = isDark
    ? 'font-body-sm text-body-sm text-accent'
    : 'font-body-sm text-body-sm text-on-surface-variant'

  const imageSurface = (
    <>
      {discountLabel ? (
        <span className="badge-discount absolute left-2.5 top-2.5 z-[1] sm:left-3 sm:top-3">
          {discountLabel}
        </span>
      ) : null}
      {productBadge ? (
        <span
          className={`badge-product absolute z-[1] left-3 top-3 ${
            discountLabel ? 'badge-product--below-discount' : ''
          }`}
        >
          {productBadge}
        </span>
      ) : null}
      {footnote && !outOfStockLabel ? (
        <span className="badge-footnote absolute right-3 top-3 z-[1]">{footnote}</span>
      ) : null}
      {outOfStockLabel ? (
        <span className="badge-stock absolute right-3 top-3 z-[1]">{outOfStockLabel}</span>
      ) : null}
      {footnote && outOfStockLabel ? (
        <span className="badge-footnote absolute bottom-3 left-3 z-[1]">{footnote}</span>
      ) : null}
      {packageImageSrcSet(imageSrc) ? (
        <PackagePhoto
          src={imageSrc}
          alt={imageAlt}
          sizes="(max-width: 640px) 50vw, 360px"
          priority={imagePriority}
        />
      ) : (
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority={imagePriority}
        sizes="(max-width: 640px) 50vw, 280px"
        className="product-card-photo object-contain p-6"
        style={{ background: 'transparent' }}
      />
      )}
    </>
  )

  const imageShell = (
    <div
      className={`product-card-media relative overflow-hidden radius-brand-lg ${toneClass[tone]} ${imageFrame === 'square' ? 'aspect-square' : 'aspect-[4/5]'}`}
    >
      {productHref ? (
        <Link
          href={productHref}
          className="product-card-media__stage block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="relative block h-full min-h-full w-full">{imageSurface}</span>
        </Link>
      ) : (
        <div className="product-card-media__stage">{imageSurface}</div>
      )}
      {canQuickAdd && onAdd ? (
        <button
          type="button"
          aria-label={addButtonLabel}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onAdd()
          }}
          className="shadow-brand-floating btn-card-add absolute bottom-3 right-3 z-[2] flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-[var(--brand-duration-fast)] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
      ) : null}
    </div>
  )

  const textBlock = (
    <div className="flex flex-col gap-1">
      <h3 lang={nameLang} className={`product-card-title ${titleClass}`}>
        {name}
      </h3>
      {nameSubtitle ? (
        <p className={`${metaClass} line-clamp-1`}>{nameSubtitle}</p>
      ) : null}
      {metaLine ? <p className={metaClass}>{metaLine}</p> : null}
      {limitedBatchNote ? <p className={noteClass}>{limitedBatchNote}</p> : null}
      <p className="mt-1 flex flex-wrap items-baseline gap-2">
        <span className={priceClass}>{price}</span>
        {compareAtPrice ? (
          <span
            className={`font-body-sm text-body-sm line-through ${
              isDark ? 'text-surface-dim' : 'text-on-surface-variant'
            }`}
          >
            {compareAtPrice}
          </span>
        ) : null}
      </p>
      {savingsLine ? <p className={`${noteClass} mt-0.5`}>{savingsLine}</p> : null}
      {shippingNote ? <p className={`${noteClass} mt-0.5`}>{shippingNote}</p> : null}
    </div>
  )

  return (
    <article className={`flex flex-col gap-3 ${className}`}>
      {imageShell}
      {productHref ? (
        <Link
          href={productHref}
          className="block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {textBlock}
        </Link>
      ) : (
        textBlock
      )}
    </article>
  )
}