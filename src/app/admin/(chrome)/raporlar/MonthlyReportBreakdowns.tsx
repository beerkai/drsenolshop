import Link from 'next/link'
import { paymentMethodLabelTr } from '@/lib/monthly-report'
import type { MonthlyPaymentBreakdown } from '@/lib/monthly-report'
import type { TopProductRow } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import {
  AdminDesktopTable,
  AdminMobileCard,
  AdminMobileCardHead,
  AdminMobileCards,
  AdminMobileMetaGrid,
} from '@/components/admin/ui/AdminMobileCard'

export function PaymentMethodPanel({ rows }: { rows: MonthlyPaymentBreakdown[] }) {
  return (
    <div className="pn-card monthly-report-panel">
      <p className="pn-eyebrow-muted" style={{ margin: '0 0 12px' }}>
        Ödeme yöntemi
      </p>
      {rows.length === 0 ? (
        <EmptyHint text="Bu ay için ödeme kırılımı yok." />
      ) : (
        <>
          <AdminDesktopTable>
            <div className="pn-table-wrap" style={{ margin: '0 -24px -24px', borderRadius: '0 0 var(--ad-radius-lg) var(--ad-radius-lg)' }}>
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Yöntem</th>
                    <th className="is-right">Sipariş</th>
                    <th className="is-right">Ciro</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.payment_method}>
                      <td>{paymentMethodLabelTr(row.payment_method)}</td>
                      <td className="is-right">{row.order_count}</td>
                      <td className="is-right">{formatPrice(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminDesktopTable>
          <AdminMobileCards>
            {rows.map((row) => (
              <AdminMobileCard key={row.payment_method}>
                <AdminMobileCardHead title={paymentMethodLabelTr(row.payment_method)} />
                <AdminMobileMetaGrid
                  items={[
                    { label: 'Sipariş', value: row.order_count, align: 'right' },
                    { label: 'Ciro', value: formatPrice(row.revenue), align: 'right' },
                  ]}
                />
              </AdminMobileCard>
            ))}
          </AdminMobileCards>
        </>
      )}
    </div>
  )
}

export function TopProductsPanel({ rows }: { rows: TopProductRow[] }) {
  return (
    <div className="pn-card monthly-report-panel">
      <p className="pn-eyebrow-muted" style={{ margin: '0 0 12px' }}>
        En çok satan ürünler
      </p>
      {rows.length === 0 ? (
        <EmptyHint text="Bu ay için ürün satışı yok." />
      ) : (
        <>
          <AdminDesktopTable>
            <div className="pn-table-wrap" style={{ margin: '0 -24px -24px', borderRadius: '0 0 var(--ad-radius-lg) var(--ad-radius-lg)' }}>
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Ürün</th>
                    <th className="is-right">Adet</th>
                    <th className="is-right">Ciro</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.product_id ?? p.product_name}>
                      <td>
                        {p.product_slug ? (
                          <Link
                            href={`/admin/urunler/${p.product_id}`}
                            className="pn-order-link"
                            style={{ fontWeight: 500 }}
                          >
                            {p.product_name}
                          </Link>
                        ) : (
                          p.product_name
                        )}
                      </td>
                      <td className="is-right">{p.units}</td>
                      <td className="is-right">{formatPrice(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminDesktopTable>
          <AdminMobileCards>
            {rows.map((p) => (
              <AdminMobileCard key={p.product_id ?? p.product_name}>
                <AdminMobileCardHead
                  title={
                    p.product_slug ? (
                      <Link href={`/admin/urunler/${p.product_id}`} className="pn-order-link">
                        {p.product_name}
                      </Link>
                    ) : (
                      p.product_name
                    )
                  }
                />
                <AdminMobileMetaGrid
                  items={[
                    { label: 'Adet', value: p.units, align: 'right' },
                    { label: 'Ciro', value: formatPrice(p.revenue), align: 'right' },
                  ]}
                />
              </AdminMobileCard>
            ))}
          </AdminMobileCards>
        </>
      )}
    </div>
  )
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="pn-empty" style={{ margin: '8px 0 0', padding: '20px 16px' }}>
      <p className="pn-empty-hint" style={{ margin: 0 }}>
        {text}
      </p>
    </div>
  )
}