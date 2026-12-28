import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { formatPrice } from '@/types'
import { StatusBadge, TestOrderBadge } from '@/components/admin/ui/Badge'
import { IconExternal } from '@/components/admin/ui/Icon'
import OrderActions from './OrderActions'
import OrderInvoiceCard from './OrderInvoiceCard'
import OrderCustomerShippingCopy from '@/components/admin/orders/OrderCustomerShippingCopy'
import DeleteTestOrderButton from '@/components/admin/orders/DeleteTestOrderButton'
import { buildOrderShippingCopyFields } from '@/lib/order-shipping-copy'

type Props = { params: Promise<{ order_number: string }> }

export default async function AdminOrderDetailPage({ params }: Props) {
  await requireAdmin()
  const { order_number } = await params

  const supabase = getSupabaseAdmin()
  const { data: order } = await supabase.from('orders').select('*').eq('order_number', order_number).maybeSingle()
  if (!order) notFound()

  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('created_at', { ascending: true })

  const shippingCopyFields = buildOrderShippingCopyFields(order)

  return (
    <div className="pn-page">
      <Link href="/admin/siparisler" className="pn-back-link">
        ← Siparişler
      </Link>

      <header className="pn-page-head" style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <p className="pn-eyebrow" style={{ marginBottom: '8px' }}>
              <span className="pn-mono">{order.order_number}</span>
            </p>
            <h1 className="pn-display pn-page-title">Sipariş Detayı</h1>
            <p className="pn-mono" style={{ color: 'var(--ad-fg-faint)', fontSize: '12px', marginTop: '6px' }}>
              {new Date(order.created_at).toLocaleString('tr-TR')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {order.is_test === true ? <TestOrderBadge /> : null}
            {order.is_test === true ? (
              <DeleteTestOrderButton
                orderId={order.id}
                orderNumber={order.order_number}
                redirectTo="/admin/siparisler"
              />
            ) : null}
            <StatusBadge value={order.status} />
          </div>
        </div>
      </header>

      <div className="order-detail-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="pn-card">
            <p className="pn-eyebrow-muted" style={{ marginBottom: '16px' }}>
              Ürünler · {items?.length ?? 0}
            </p>
            {(items ?? []).map((it) => (
              <div
                key={it.id}
                style={{
                  display: 'flex',
                  gap: '14px',
                  paddingBottom: '14px',
                  marginBottom: '14px',
                  borderBottom: '1px solid var(--ad-line-faint)',
                }}
              >
                <div
                  style={{
                    width: '56px',
                    height: '70px',
                    flexShrink: 0,
                    backgroundColor: 'var(--ad-surface-2)',
                    position: 'relative',
                    border: '1px solid var(--ad-line-faint)',
                    borderRadius: 'var(--ad-radius-sm)',
                    overflow: 'hidden',
                  }}
                >
                  {it.product_image ? (
                    <Image src={it.product_image} alt={it.product_name} fill sizes="56px" style={{ objectFit: 'cover' }} />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ad-fg-faint)' }}>
                      —
                    </div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: 'var(--ad-fg)', fontSize: '14px', fontWeight: 500, lineHeight: 1.3, margin: '0 0 4px' }}>
                    {it.product_name}
                  </p>
                  {it.variant_label && (
                    <p style={{ fontSize: '12px', color: 'var(--ad-fg-faint)', margin: '0 0 6px' }}>
                      {it.variant_label}
                    </p>
                  )}
                  <p className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', margin: 0 }}>
                    {it.quantity} × {formatPrice(Number(it.unit_price))} · KDV %{Number(it.tax_rate ?? 0)}
                  </p>
                  {it.product_slug && (
                    <Link
                      href={`/urun/${it.product_slug}`}
                      target="_blank"
                      style={{
                        fontSize: '12px',
                        color: 'var(--ad-gold-deep)',
                        textDecoration: 'none',
                        marginTop: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontWeight: 500,
                      }}
                    >
                      Siteye git <IconExternal size={9} />
                    </Link>
                  )}
                </div>
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                  <p className="pn-mono" style={{ fontSize: '17px', fontWeight: 500, color: 'var(--ad-fg)', margin: 0 }}>
                    {formatPrice(Number(it.subtotal))}
                  </p>
                </div>
              </div>
            ))}

            <div style={{ paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <SumRow label="Ara Toplam" value={formatPrice(Number(order.subtotal))} />
              <SumRow label="· içerisinde KDV" value={formatPrice(Number(order.tax_amount ?? 0))} muted />
              <SumRow
                label="Kargo"
                value={Number(order.shipping_cost ?? 0) > 0 ? formatPrice(Number(order.shipping_cost)) : 'Ücretsiz'}
              />
              <div
                style={{
                  borderTop: '1px solid var(--ad-line)',
                  marginTop: '8px',
                  paddingTop: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ad-fg)' }}>
                  Toplam
                </span>
                <span className="pn-mono" style={{ fontSize: '24px', fontWeight: 500, color: 'var(--ad-gold-deep)' }}>
                  {formatPrice(Number(order.total_amount))}
                </span>
              </div>
            </div>
          </div>

          <OrderCustomerShippingCopy fields={shippingCopyFields} />

          {order.notes && (
            <div className="pn-card">
              <p className="pn-eyebrow-muted" style={{ marginBottom: '12px' }}>Müşteri Notu</p>
              <p style={{ color: 'var(--ad-fg)', fontSize: '13px', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                {order.notes}
              </p>
            </div>
          )}
        </div>

        <div className="order-detail-aside">
          <OrderActions
            orderId={order.id}
            orderNumber={order.order_number}
            status={order.status}
            paymentStatus={order.payment_status}
            paymentMethod={order.payment_method}
            paymentRef={order.payment_ref}
            trackingNumber={order.tracking_number}
            isTest={order.is_test === true}
          />
          <OrderInvoiceCard
            orderId={order.id}
            invoiceFilename={order.invoice_filename ?? null}
            invoiceSentAt={order.invoice_sent_at ?? null}
            invoiceSentTo={order.invoice_sent_to ?? null}
            hasStoredInvoice={Boolean(order.invoice_storage_path)}
          />
        </div>
      </div>
    </div>
  )
}

function SumRow({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div
      className="pn-mono"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: muted ? '11px' : '12px',
        color: muted ? 'var(--ad-fg-faint)' : 'var(--ad-fg-muted)',
      }}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
