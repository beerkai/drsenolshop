import Link from 'next/link'

export interface Crumb {
  label: string
  href?: string
}

interface Props {
  items: Crumb[]
}

/** Mono breadcrumb: "Admin › Siparişler › DS-2026-0001" */
export function Breadcrumb({ items }: Props) {
  return (
    <nav aria-label="Breadcrumb" className="pn-breadcrumb">
      {items.map((crumb, i) => {
        const isLast = i === items.length - 1
        const hideOnMobile = !isLast
        return (
          <span
            key={i}
            className={[
              'pn-breadcrumb-part',
              hideOnMobile && 'pn-breadcrumb-skip',
              isLast && 'is-current',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            {crumb.href && !isLast ? (
              <Link href={crumb.href}>{crumb.label}</Link>
            ) : (
              <span>{crumb.label}</span>
            )}
            {!isLast && <span className="pn-breadcrumb-sep pn-breadcrumb-skip" aria-hidden>›</span>}
          </span>
        )
      })}
    </nav>
  )
}
