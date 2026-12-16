import { bundleSetTaglineForSlug } from '@/lib/bundle-composition'
import { bundleSavingsCopy } from '@/lib/bundle-savings'
import { formatPrice } from '@/types'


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
  bundleSlug?: string | null
  /** Koyu kart zemini — fiyat kemik, eski fiyat soluk krem */
  tone?: 'light' | 'dark'
  /** Gramajlı ürünlerde sağda birim fiyat */
  unitPricePer100g?: string | null
  /** Kart düzeni: fiyat satırı + birim fiyat aynı hizada */
  layout?: 'stack' | 'productDetail'
}

export default function ProductPriceRow({
  price,
  placeholder,
  size = 'card',
  showDiscountBadge = true,
  isSetBundle = false,
  separatePurchaseTotal = null,
  bundleSlug = null,
  tone = 'light',
  unitPricePer100g = null,
  layout = 'stack',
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
  const bundleCopy = isSetBundle
    ? bundleSavingsCopy(price.current, separatePurchaseTotal, bundleSlug)
    : null

  const priceLine = (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${size === 'inline' ? 'justify-end' : ''}`}>
      {price.original && price.original > price.current ? (
        <span className={originalClass}>{formatPrice(price.original)}</span>
      ) : null}
      <span className={currentClass}>{formatPrice(price.current)}</span>
      {showDiscountBadge && isSetBundle && hasDiscount ? (
        <span className={`${badgeClass} px-1.5 py-0.5`}>{`-%${price.discount}`}</span>
      ) : null}
      {showDiscountBadge && hasDiscount && !isSetBundle ? (
        <span className={`${badgeClass} px-1.5 py-0.5 ${size === 'inline' ? 'basis-full text-center' : ''}`}>
          -%{price.discount}
        </span>
      ) : null}
    </div>
  )

  return (
    <div className="flex flex-col gap-0.5" suppressHydrationWarning>
      {price.campaignLabel ? (
        <span
          className={`ed-price${onDark ? ' ed-price--on-dark' : ''} block max-w-full break-words font-label-spec text-[10px] uppercase leading-tight tracking-[0.08em]`}
        >
          {price.campaignLabel}
        </span>
      ) : null}
      {layout === 'productDetail' ? (
        <div className="flex w-full items-end justify-between gap-3">
          {priceLine}
          {unitPricePer100g ? (
            <span className="shrink-0 text-right font-body-sm text-body-sm text-on-surface-variant tabular-nums">
              {unitPricePer100g}
            </span>
          ) : null}
        </div>
      ) : (
        priceLine
      )}
      {bundleCopy?.savingsLine ? (
        <span
          className={
            onDark
              ? 'ed-price-compare ed-price-compare--on-dark font-body-sm text-body-sm'
              : 'font-body-sm text-body-sm text-on-surface-variant'
          }
        >
          {bundleCopy.savingsLine}
        </span>
      ) : isSetBundle && bundleCopy?.bundleTagline ? (
        <span
          className={
            onDark
              ? 'ed-price-compare ed-price-compare--on-dark font-body-sm text-body-sm'
              : 'font-body-sm text-body-sm text-on-surface-variant'
          }
        >
          {bundleCopy.bundleTagline ?? bundleSetTaglineForSlug(bundleSlug)}
        </span>
      ) : null}
    </div>
  )
}
