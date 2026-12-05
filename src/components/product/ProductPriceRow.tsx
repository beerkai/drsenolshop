import { formatPrice } from '@/types'

const SET_BUNDLE_BADGE = '%25 set avantajı'

interface ProductPriceRowProps {
  price: {
    current: number
    original: number | null
    discount: number
    campaignLabel?: string | null
  } | null
  placeholder?: string
  /** Kart alt satırı için kompakt görünüm */
  size?: 'card' | 'inline'
  /** -%15 rozeti */
  showDiscountBadge?: boolean
  isSetBundle?: boolean
  separatePurchaseTotal?: number | null
}

export default function ProductPriceRow({
  price,
  placeholder,
  size = 'card',
  showDiscountBadge = true,
  isSetBundle = false,
  separatePurchaseTotal = null,
}: ProductPriceRowProps) {
  if (!price || price.current <= 0) {
    if (!placeholder) return null
    return (
      <span className="font-label-spec text-label-spec uppercase text-on-surface-variant">{placeholder}</span>
    )
  }

  const currentClass =
    size === 'card'
      ? 'font-price-tag text-price-tag font-medium text-honey-amber'
      : 'font-price-tag text-sm font-medium text-honey-amber'
  const originalClass =
    size === 'card'
      ? 'font-price-tag text-price-tag text-on-surface-variant line-through'
      : 'font-price-tag text-sm text-on-surface-variant line-through'
  const badgeClass =
    size === 'card'
      ? 'font-label-spec text-[10px] uppercase tracking-wider text-charcoal-pure'
      : 'font-label-spec text-[9px] uppercase tracking-wider text-charcoal-pure'

  const hasDiscount = price.original !== null && price.original > price.current && price.discount > 0
  const separateTotal =
    separatePurchaseTotal !== null && separatePurchaseTotal !== undefined && separatePurchaseTotal > 0
      ? separatePurchaseTotal
      : isSetBundle && price.original && price.original > price.current
        ? price.original
        : null

  return (
    <div className="flex flex-col gap-0.5" suppressHydrationWarning>
      {price.campaignLabel ? (
        <span className="font-label-spec text-[10px] uppercase tracking-[0.12em] text-honey-amber">
          {price.campaignLabel}
        </span>
      ) : null}
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
        {price.original && price.original > price.current ? (
          <span className={originalClass}>{formatPrice(price.original)}</span>
        ) : null}
        <span className={currentClass}>{formatPrice(price.current)}</span>
        {showDiscountBadge && isSetBundle && hasDiscount ? (
          <span className={`${badgeClass} bg-honey-amber/25 px-1.5 py-0.5`}>{SET_BUNDLE_BADGE}</span>
        ) : null}
        {showDiscountBadge && hasDiscount && !isSetBundle ? (
          <span className={`${badgeClass} bg-honey-amber/25 px-1.5 py-0.5`}>
            -%{price.discount}
          </span>
        ) : null}
      </div>
      {isSetBundle && separateTotal ? (
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          Ayrı ayrı alsanız {formatPrice(separateTotal)}
        </span>
      ) : null}
    </div>
  )
}
