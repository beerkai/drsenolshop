import Image from 'next/image'
import { Plus } from 'lucide-react'
import type { ProductCardTone } from './types'

const toneClass: Record<ProductCardTone, string> = {
  sage: 'surface-card-sage',
  lavender: 'surface-card-lavender',
  sand: 'surface-card-sand',
  honey: 'surface-card-honey',
}

export type BrandProductCardProps = {
  name: string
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
  /** Vitrin dışı küçük etiket (ör. Yeni) */
  footnote?: string
  outOfStockLabel?: string
  imageSrc: string
  imageAlt: string
  tone?: ProductCardTone
  onAdd?: () => void
  canQuickAdd?: boolean
  imagePriority?: boolean
  presentation?: 'light' | 'dark'
  className?: string
}

export default function ProductCard({
  name,
  metaLine,
  price,
  compareAtPrice,
  discountLabel,
  productBadge,
  limitedBatchNote,
  savingsLine,
  footnote,
  outOfStockLabel,
  imageSrc,
  imageAlt,
  tone = 'sand',
  onAdd,
  canQuickAdd = false,
  imagePriority = false,
  presentation = 'light',
  className = '',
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

  return (
    <article className={`flex flex-col gap-3 ${className}`}>
      <div className={`relative overflow-hidden radius-brand-lg ${toneClass[tone]} aspect-[4/5]`}>
        {discountLabel ? (
          <span className="badge-discount absolute left-3 top-3 z-[1] font-nav-caps">
            {discountLabel}
          </span>
        ) : null}
        {productBadge ? (
          <span
            className={`badge-product absolute z-[1] ${
              discountLabel ? 'left-3 top-10' : 'left-3 top-3'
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
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority={imagePriority}
          sizes="(max-width: 640px) 50vw, 280px"
          className="object-contain p-6"
        />
        {canQuickAdd && onAdd ? (
          <button
            type="button"
            aria-label="Sepete ekle"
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
      <div className="flex flex-col gap-1">
        <h3 className={titleClass}>{name}</h3>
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
      </div>
    </article>
  )
}