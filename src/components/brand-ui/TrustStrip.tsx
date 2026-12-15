import type { TrustStripItem } from './types'

type TrustStripProps = {
  items: TrustStripItem[]
  className?: string
}

export default function TrustStrip({ items, className = '' }: TrustStripProps) {
  return (
    <ul
      className={`flex flex-col gap-4 border-y border-[var(--brand-color-outline)] py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-0 ${className}`}
    >
      {items.map((item, index) => (
        <li
          key={item.id}
          className={`flex flex-1 items-center justify-center gap-2 px-2 font-body-sm text-body-sm text-on-surface-variant ${
            index > 0 ? 'sm:border-l sm:border-[var(--brand-color-outline)]' : ''
          }`}
        >
          {item.icon ? (
            <span className="text-accent [&_svg]:h-4 [&_svg]:w-4" aria-hidden>
              {item.icon}
            </span>
          ) : null}
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}