import type { ReactNode } from 'react'

/** Masaüstü tablo sarmalayıcı — mobilde gizlenir (pn-adm-cards ile eşleştir). */
export function AdminDesktopTable({ children }: { children: ReactNode }) {
  return <div className="pn-adm-table-view">{children}</div>
}

/** Mobil kart listesi — masaüstünde gizlenir. */
export function AdminMobileCards({ children }: { children: ReactNode }) {
  return <div className="pn-adm-cards">{children}</div>
}

export function AdminMobileCard({ children }: { children: ReactNode }) {
  return <article className="pn-adm-card">{children}</article>
}

export function AdminMobileCardHead({
  title,
  aside,
}: {
  title: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className="pn-adm-card__head">
      <div className="pn-adm-card__title">{title}</div>
      {aside ? <div className="pn-adm-card__aside">{aside}</div> : null}
    </div>
  )
}

export function AdminMobileCardStack({ children }: { children: ReactNode }) {
  return <div className="pn-adm-card__stack">{children}</div>
}

export function AdminMobileMetaGrid({
  items,
  columns = 2,
}: {
  items: { label: string; value: ReactNode; align?: 'left' | 'right' }[]
  /** 3 = tek satırda üç alan (müşteri kartları vb.) */
  columns?: 2 | 3
}) {
  return (
    <dl className={['pn-adm-card__meta', columns === 3 && 'is-cols-3'].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <div key={item.label} className="pn-adm-card__meta-item">
          <dt>{item.label}</dt>
          <dd className={item.align === 'right' ? 'is-num' : undefined}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function AdminMobileCardActions({ children }: { children: ReactNode }) {
  return <div className="pn-adm-card__actions">{children}</div>
}