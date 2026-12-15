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
  tasteNote?: string
  sizeLabel: string
  price: string
  compareAtPrice?: string
  discountLabel?: string
  imageSrc: string
  imageAlt: string
  tone?: ProductCardTone
  onAdd?: () => void
  /** Vitrin kartında sepete ekle; stok yoksa gizlenir */
  inStock?: boolean
  imagePriority?: boolean
  /** Signature koyu kart */
  presentation?: 'light' | 'dark'
  className?: string
}

export default function ProductCard({
  name,
  tasteNote,
  sizeLabel,
  price,
  compareAtPrice,
  discountLabel,
  imageSrc,
  imageAlt,
  tone = 'sand',
  onAdd,
  inStock = true,
  imagePriority = false,
  presentation = 'light',
  className = '',
}: BrandProductCardProps) {
  const meta = [tasteNote, sizeLabel].filter(Boolean).join(' · ')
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

  return (
    <article className={`flex flex-col gap-3 ${className}`}>
      <div className={`relative overflow-hidden radius-brand-lg ${toneClass[tone]} aspect-[4/5]`}>
        {discountLabel ? (
          <span className="badge-discount absolute left-3 top-3 rounded-md px-2 py-1 font-headline-sm text-[0.6875rem] font-medium">
            {discountLabel}
          </span>
        ) : null}
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority={imagePriority}
          sizes="(max-width: 640px) 50vw, 280px"
          className="object-contain p-6"
        />
        {inStock && onAdd ? (
          <button
            type="button"
            aria-label="Sepete ekle"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onAdd()
            }}
            className="shadow-brand-floating absolute bottom-3 right-3 z-[2] flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest text-primary transition-transform duration-[var(--brand-duration-fast)] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className={titleClass}>{name}</h3>
        {meta ? <p className={metaClass}>{meta}</p> : null}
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
      </div>
    </article>
  )
}