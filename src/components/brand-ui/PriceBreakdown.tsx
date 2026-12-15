import type { PriceBreakdownRow } from './types'

type PriceBreakdownProps = {
  rows: PriceBreakdownRow[]
  totalLabel: string
  totalValue: string
  totalHint?: string
  className?: string
}

export default function PriceBreakdown({
  rows,
  totalLabel,
  totalValue,
  totalHint,
  className = '',
}: PriceBreakdownProps) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <dl className="flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4">
            <dt className="font-body-md text-body-md text-on-surface-variant">{row.label}</dt>
            <dd
              className={`font-headline-sm text-body-md font-medium tabular-nums ${
                row.emphasis === 'discount' ? 'text-discount' : 'text-on-surface'
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-end justify-between gap-4 border-t border-[var(--brand-color-outline)] pt-4">
        <div>
          <p className="font-headline-sm text-body-md font-semibold text-on-surface">{totalLabel}</p>
          {totalHint ? (
            <p className="font-body-sm text-body-sm text-on-surface-variant">{totalHint}</p>
          ) : null}
        </div>
        <p className="font-headline-lg text-headline-md font-semibold tabular-nums text-on-surface">
          {totalValue}
        </p>
      </div>
    </div>
  )
}