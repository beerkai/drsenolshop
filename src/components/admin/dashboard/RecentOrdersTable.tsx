import Link from 'next/link'
import type { ListedOrder } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import { Badge, StatusBadge, TestOrderBadge } from '../ui/Badge'
import { EmptyState } from '../ui/EmptyState'
import DeleteTestOrderButton from '@/components/admin/orders/DeleteTestOrderButton'
import { AdminDesktopTable } from '../ui/AdminMobileCard'

const PAYMENT_METHOD_TR: Record<string, string> = {
  bank_transfer: 'Havale',
  paytr: 'Kart',
  iyzico: 'Kart',
  stripe: 'Kart',
  cash_on_delivery: 'Kapıda',
}

const INVOICE_NEEDED_STATUSES = new Set(['paid', 'preparing', 'shipped', 'delivered'])

const PAYMENT_STATUS_TR: Record<string, string> = {
  pending: 'Bekliyor',
  authorized: 'Onay bekliyor',
  captured: 'Alındı',
  failed: 'Başarısız',
  refunded: 'İade',
}

const STATUS_MINI: Record<string, string> = {
  pending: 'Bekliyor',
  paid: 'Ödendi',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim',
  cancelled: 'İptal',
  refunded: 'İade',
}

function orderStatusAccentClass(status: string): string {
  switch (status) {
    case 'delivered':
      return 'is-delivered'
    case 'paid':
    case 'preparing':
      return 'is-fulfillment'
    case 'shipped':
      return 'is-shipped'
    case 'pending':
      return 'is-pending'
    case 'cancelled':
    case 'refunded':
      return 'is-cancelled'
    default:
      return 'is-pending'
  }
}

function formatOrderDateShort(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isPaymentSettled(paymentStatus: string): boolean {
  return paymentStatus === 'captured' || paymentStatus === 'authorized'
}

function paymentMethodKind(method: string): 'card' | 'bank' | 'cod' | 'other' {
  if (method === 'bank_transfer') return 'bank'
  if (method === 'cash_on_delivery') return 'cod'
  if (method === 'paytr' || method === 'iyzico' || method === 'stripe') return 'card'
  return 'other'
}

function PaymentMethodBadge({ method }: { method: string }) {
  const kind = paymentMethodKind(method)
  const label = PAYMENT_METHOD_TR[method] ?? method
  return (
    <span className={['order-card-c__pay-method', kind === 'card' && 'is-card', kind === 'bank' && 'is-bank', kind === 'cod' && 'is-cod'].filter(Boolean).join(' ')}>
      {kind === 'card' && (
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20" />
        </svg>
      )}
      {kind === 'bank' && (
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
          <path d="M3 10h18M5 10V18M9 10V18M15 10V18M19 10V18M12 3l9 5H3l9-5z" />
        </svg>
      )}
      {kind === 'cod' && (
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
          <path d="M12 2v20M17 7H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      )}
      {label}
    </span>
  )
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
                        <Badge tone="gold">Fatura Gönderildi</Badge>
                      </span>
                    ) : INVOICE_NEEDED_STATUSES.has(o.status) ? (
                      <span
                        style={{
                          display: 'block',
                          marginTop: '4px',
                          fontSize: '12px',
                          color: 'var(--ad-fg-faint)',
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
                    <span className="pn-mono" style={{ fontSize: '17px', fontWeight: 500 }}>{formatPrice(o.total_amount)}</span>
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

      <div className="orders-mobile-list">
        {orders.map((o) => (
          <OrderMobileCard key={o.id} order={o} />
        ))}
      </div>
    </>
  )
}

function OrderMobileCard({ order: o }: { order: ListedOrder }) {
  const settled = isPaymentSettled(o.payment_status)
  const statusMini = STATUS_MINI[o.status] ?? o.status
  const needsInvoice = !o.invoice_sent_at && INVOICE_NEEDED_STATUSES.has(o.status)

  return (
    <Link href={`/admin/siparisler/${o.order_number}`} className={['order-card-c', orderStatusAccentClass(o.status)].join(' ')}>
      <div className="order-card-c__head">
        <div className="order-card-c__id-block">
          <span className="order-card-c__order-no pn-mono">{o.order_number}</span>
          <span className="order-card-c__status-mini">{statusMini}</span>
          {o.is_test ? <span className="order-card-c__tag-test">Test</span> : null}
        </div>
        <span className="order-card-c__amount pn-mono">{formatPrice(o.total_amount)}</span>
      </div>

      <div className="order-card-c__row2">
        <span className="order-card-c__customer">{o.customer_name}</span>
        <span className="order-card-c__date pn-mono">{formatOrderDateShort(o.created_at)}</span>
      </div>

      <div className="order-card-c__tags-row">
        <PaymentMethodBadge method={o.payment_method} />
        <span className={['order-card-c__ind', settled ? 'is-ok' : 'is-warn'].join(' ')}>
          {settled ? '✓' : '○'} {settled ? 'Ödendi' : (PAYMENT_STATUS_TR[o.payment_status] ?? 'Bekliyor')}
        </span>
        {o.invoice_sent_at ? (
          <span className="order-card-c__ind is-ok">✓ Fatura</span>
        ) : needsInvoice ? (
          <span className="order-card-c__ind is-muted">Fatura bekliyor</span>
        ) : null}
        {o.is_test ? (
          <span className="order-card-c__actions">
            <DeleteTestOrderButton orderId={o.id} orderNumber={o.order_number} />
          </span>
        ) : null}
      </div>
    </Link>
  )
}