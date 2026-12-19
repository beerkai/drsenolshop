import Link from 'next/link'
import type { ListedOrder } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import { Badge, StatusBadge, TestOrderBadge } from '../ui/Badge'
import { EmptyState } from '../ui/EmptyState'
import DeleteTestOrderButton from '@/components/admin/orders/DeleteTestOrderButton'
import {
  AdminDesktopTable,
  AdminMobileCard,
  AdminMobileCardHead,
  AdminMobileCardStack,
  AdminMobileCards,
  AdminMobileMetaGrid,
} from '../ui/AdminMobileCard'

const PAYMENT_METHOD_TR: Record<string, string> = {
  bank_transfer: 'Havale',
  paytr: 'Kart',
  iyzico: 'Kart',
  stripe: 'Kart',
  cash_on_delivery: 'Kapıda ödeme',
}

const INVOICE_NEEDED_STATUSES = new Set(['paid', 'preparing', 'shipped', 'delivered'])

const PAYMENT_STATUS_TR: Record<string, string> = {
  pending: 'Bekliyor',
  authorized: 'Onay bekliyor',
  captured: 'Alındı',
  failed: 'Başarısız',
  refunded: 'İade',
}

interface Props {
  orders: ListedOrder[]
  withHeader?: boolean
}

export function RecentOrdersTable({ orders, withHeader = true }: Props) {
  if (orders.length === 0) {
    return <EmptyState title="Henüz sipariş yok." hint="İlk sipariş geldiğinde burada görünecek." />
  }

  return (
    <>
      <AdminDesktopTable>
        <div className="pn-table-wrap">
          <table className="pn-table">
            {withHeader && (
              <thead>
                <tr>
                  <th>Sipariş</th>
                  <th>Müşteri</th>
                  <th>Durum</th>
                  <th>Ödeme</th>
                  <th className="is-right">Tutar</th>
                  <th className="is-right">Tarih</th>
                </tr>
              </thead>
            )}
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <Link href={`/admin/siparisler/${o.order_number}`} className="pn-order-link">
                        {o.order_number}
                      </Link>
                      {o.is_test ? <TestOrderBadge /> : null}
                      {o.is_test ? (
                        <DeleteTestOrderButton orderId={o.id} orderNumber={o.order_number} />
                      ) : null}
                    </div>
                    {o.invoice_sent_at ? (
                      <span style={{ display: 'block', marginTop: '4px' }}>
                        <Badge tone="gold" bracketed>
                          Fatura Gönderildi
                        </Badge>
                      </span>
                    ) : INVOICE_NEEDED_STATUSES.has(o.status) ? (
                      <span
                        className="pn-mono"
                        style={{
                          display: 'block',
                          marginTop: '4px',
                          fontSize: '9px',
                          letterSpacing: '0.16em',
                          color: 'var(--ad-fg-faint)',
                          textTransform: 'uppercase',
                        }}
                      >
                        E-fatura bekleniyor
                      </span>
                    ) : null}
                  </td>
                  <td>
                    <p style={{ color: 'var(--ad-fg)', margin: 0, fontSize: '13px' }}>{o.customer_name}</p>
                    <p style={{ color: 'var(--ad-fg-faint)', margin: '2px 0 0', fontSize: '11px' }}>{o.customer_email}</p>
                  </td>
                  <td><StatusBadge value={o.status} /></td>
                  <td>
                    <p className="pn-pay-method">{PAYMENT_METHOD_TR[o.payment_method] ?? o.payment_method}</p>
                    <p className="pn-pay-status">{PAYMENT_STATUS_TR[o.payment_status] ?? o.payment_status}</p>
                  </td>
                  <td className="is-right">
                    <span className="pn-display" style={{ fontSize: '17px', fontWeight: 500 }}>{formatPrice(o.total_amount)}</span>
                  </td>
                  <td className="is-right pn-mono" style={{ fontSize: '11px', color: 'var(--ad-fg-faint)' }}>
                    {new Date(o.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminDesktopTable>

      <AdminMobileCards>
        {orders.map((o) => (
          <AdminMobileCard key={o.id}>
            <AdminMobileCardHead
              title={
                <Link href={`/admin/siparisler/${o.order_number}`} className="pn-order-link" style={{ fontSize: '14px' }}>
                  {o.order_number}
                </Link>
              }
              aside={<StatusBadge value={o.status} />}
            />
            {o.is_test ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <TestOrderBadge />
                <DeleteTestOrderButton orderId={o.id} orderNumber={o.order_number} />
              </div>
            ) : null}
            <AdminMobileCardStack>
              <span style={{ color: 'var(--ad-fg)', fontWeight: 500 }}>{o.customer_name}</span>
              <span>{o.customer_email}</span>
              <span className="pn-mono" style={{ fontSize: '11px', color: 'var(--ad-fg-muted)' }}>
                {PAYMENT_METHOD_TR[o.payment_method] ?? o.payment_method} · {PAYMENT_STATUS_TR[o.payment_status] ?? o.payment_status}
              </span>
            </AdminMobileCardStack>
            <AdminMobileMetaGrid
              items={[
                { label: 'Tutar', value: formatPrice(o.total_amount), align: 'right' },
                {
                  label: 'Tarih',
                  value: new Date(o.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                },
              ]}
            />
            {o.invoice_sent_at ? (
              <div style={{ marginTop: 10 }}>
                <Badge tone="gold" bracketed>Fatura Gönderildi</Badge>
              </div>
            ) : INVOICE_NEEDED_STATUSES.has(o.status) ? (
              <p className="pn-mono" style={{ margin: '10px 0 0', fontSize: '9px', letterSpacing: '0.14em', color: 'var(--ad-fg-faint)', textTransform: 'uppercase' }}>
                E-fatura bekleniyor
              </p>
            ) : null}
          </AdminMobileCard>
        ))}
      </AdminMobileCards>
    </>
  )
}