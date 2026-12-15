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
  className = '',
}: BrandProductCardProps) {
  const meta = [tasteNote, sizeLabel].filter(Boolean).join(' · ')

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
          sizes="(max-width: 640px) 50vw, 280px"
          className="object-contain p-6"
        />
        <button
          type="button"
          aria-label="Sepete ekle"
          onClick={onAdd}
          className="shadow-brand-floating absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest text-primary transition-transform duration-[var(--brand-duration-fast)] hover:scale-105"
        >
          <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-headline-md text-headline-md text-on-surface">{name}</h3>
        {meta ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant">{meta}</p>
        ) : null}
        <p className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="font-headline-sm text-body-lg font-semibold text-on-surface">{price}</span>
          {compareAtPrice ? (
            <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
              {compareAtPrice}
            </span>
          ) : null}
        </p>
      </div>
    </article>
  )
}