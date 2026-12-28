import Link from 'next/link'
import type { StockRow } from '@/lib/admin-data'
import { getAdminStockLevel } from '@/lib/admin-stock-level'
import { Badge } from '@/components/admin/ui/Badge'
import { IconArrowRight } from '@/components/admin/ui/Icon'
import { AdminDesktopTable } from '@/components/admin/ui/AdminMobileCard'

export function StockList({ rows }: { rows: StockRow[] }) {
  return (
    <>
      <AdminDesktopTable>
        <div className="pn-table-wrap stok-table-wrap">
          <table className="pn-table stok-table">
            <thead>
              <tr>
                <th>Ürün</th>
                <th>Varyant</th>
                <th className="is-right">Stok</th>
                <th className="is-right">Durum</th>
                <th aria-label="actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const info = getAdminStockLevel(r.stock, r.low_stock_threshold)
                return (
                  <tr key={r.variant_id} className={`stok-row stok-row--${info.level}`}>
                    <td>
                      <p style={{ color: 'var(--ad-fg)', fontSize: '13px', margin: 0, fontWeight: 500 }}>
                        {r.product_name}
                      </p>
                      <p
                        className="pn-mono"
                        style={{
                          fontSize: '10px',
                          color: 'var(--ad-fg-faint)',
                          margin: '2px 0 0',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {r.product_slug}
                      </p>
                    </td>
                    <td>
                      {r.variant_label ? (
                        <span className="stok-variant-pill">{r.variant_label}</span>
                      ) : (
                        <span style={{ color: 'var(--ad-fg-faint)', fontSize: '13px' }}>—</span>
                      )}
                    </td>
                    <td className="is-right">
                      <span className="stok-qty-cell">
                        <span className="stok-qty" style={{ color: info.qtyColor }}>
                          {r.stock}
                        </span>
                        <span className="stok-qty-unit">adet</span>
                      </span>
                    </td>
                    <td className="is-right">
                      <Badge tone={info.tone}>{info.label}</Badge>
                    </td>
                    <td className="is-right">
                      <Link href={`/admin/urunler/${r.product_id}`} className="pn-btn pn-btn-secondary pn-btn-sm">
                        Düzenle <IconArrowRight size={11} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </AdminDesktopTable>

      <div className="stok-mobile-list">
        {rows.map((r) => {
          const info = getAdminStockLevel(r.stock, r.low_stock_threshold)
          const showBadge = info.level !== 'ok'
          return (
            <article key={r.variant_id} className={`stok-card stok-card--${info.level}`}>
              <div className="stok-card__marker" aria-hidden />
              <div className="stok-card__main">
                <p className="stok-card__name">{r.product_name}</p>
                <div className="stok-card__meta">
                  {r.variant_label ? <span className="stok-card__variant">{r.variant_label}</span> : null}
                  {showBadge ? <Badge tone={info.tone}>{info.label}</Badge> : null}
                </div>
                <div className="stok-card__aside">
                  <div className="stok-card__qty-wrap">
                    <span className="stok-qty" style={{ color: info.qtyColor }}>
                      {r.stock}
                    </span>
                    <span className="stok-qty-unit">adet</span>
                  </div>
                  <Link
                    href={`/admin/urunler/${r.product_id}`}
                    className="pn-icon-btn stok-card__edit"
                    aria-label="Ürünü düzenle"
                  >
                    <IconArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}