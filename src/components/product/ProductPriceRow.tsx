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
  /** Koyu kart zemini — fiyat kemik, eski fiyat soluk krem */
  tone?: 'light' | 'dark'
}

export default function ProductPriceRow({
  price,
  placeholder,
  size = 'card',
  showDiscountBadge = true,
  isSetBundle = false,
  separatePurchaseTotal = null,
  tone = 'light',
}: ProductPriceRowProps) {
  if (!price || price.current <= 0) {
    if (!placeholder) return null
    return (
      <span className="font-label-spec text-label-spec uppercase text-on-surface-variant">{placeholder}</span>
    )
  }

  const onDark = tone === 'dark'
  const currentClass =
    size === 'card'
      ? `ed-price${onDark ? ' ed-price--on-dark' : ''} font-price-tag text-price-tag font-medium`
      : `ed-price${onDark ? ' ed-price--on-dark' : ''} font-price-tag text-sm font-medium`
  const originalClass =
    size === 'card'
      ? `ed-price-compare${onDark ? ' ed-price-compare--on-dark' : ''} font-price-tag text-price-tag line-through`
      : `ed-price-compare${onDark ? ' ed-price-compare--on-dark' : ''} font-price-tag text-sm line-through`
  const badgeClass =
    size === 'card'
      ? 'ed-price-badge font-label-spec text-[10px] uppercase tracking-wider'
      : 'ed-price-badge font-label-spec text-[9px] uppercase tracking-wider'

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
        <span className={`ed-price${onDark ? ' ed-price--on-dark' : ''} font-label-spec text-[10px] uppercase tracking-[0.12em]`}>
          {price.campaignLabel}
        </span>
      ) : null}
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
        {price.original && price.original > price.current ? (
          <span className={originalClass}>{formatPrice(price.original)}</span>
        ) : null}
        <span className={currentClass}>{formatPrice(price.current)}</span>
        {showDiscountBadge && isSetBundle && hasDiscount ? (
          <span className={`${badgeClass} px-1.5 py-0.5`}>{SET_BUNDLE_BADGE}</span>
        ) : null}
        {showDiscountBadge && hasDiscount && !isSetBundle ? (
          <span className={`${badgeClass} px-1.5 py-0.5`}>
            -%{price.discount}
          </span>
        ) : null}
      </div>
      {isSetBundle && separateTotal ? (
        <span className={onDark ? 'ed-price-compare ed-price-compare--on-dark font-body-sm text-body-sm' : 'font-body-sm text-body-sm text-on-surface-variant'}>
          Ayrı ayrı alsanız {formatPrice(separateTotal)}
        </span>
      ) : null}
    </div>
  )
}
