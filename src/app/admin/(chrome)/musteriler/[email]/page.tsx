import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin-auth'
import { getCustomerDetail } from '@/lib/admin-data'
import { getSupabaseAdmin } from '@/lib/supabase'
import { formatPrice } from '@/types'
import { StatusBadge, Badge } from '@/components/admin/ui/Badge'
import { MetricCard } from '@/components/admin/dashboard/MetricCard'
import CustomerNotes, { type CustomerNote } from './CustomerNotes'
import {
  AdminDesktopTable,
  AdminMobileCard,
  AdminMobileCardHead,
  AdminMobileCards,
  AdminMobileMetaGrid,
} from '@/components/admin/ui/AdminMobileCard'

type Props = { params: Promise<{ email: string }> }

export default async function CustomerDetailPage({ params }: Props) {
  await requireAdmin()
  const { email: emailRaw } = await params
  const email = decodeURIComponent(emailRaw)
  const detail = await getCustomerDetail(email)
  if (!detail) notFound()

  // Admin notları
  const { data: noteRows } = await getSupabaseAdmin()
    .from('customer_notes')
    .select('*')
    .eq('customer_email', email.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(50)
  const notes = (noteRows ?? []) as CustomerNote[]

  return (
    <div>
      <Link
        href="/admin/musteriler"
        style={{
          fontFamily: 'var(--font-jetbrains), monospace',
          fontSize: '10px',
          letterSpacing: '0.22em',
          color: 'var(--ad-fg-muted)',
          textTransform: 'uppercase',
          textDecoration: 'none',
          display: 'inline-block',
          marginBottom: '20px',
        }}
      >
        ← Müşteriler
      </Link>

      {/* Üst — Müşteri kimlik kartı */}
      <div className="pn-card" style={{ marginBottom: '24px' }}>
        <p className="pn-eyebrow" style={{ marginBottom: '10px' }}>Müşteri</p>
        <h1 className="pn-display" style={{ fontSize: '26px', fontWeight: 500, color: 'var(--ad-fg)', lineHeight: 1.1, margin: '0 0 8px' }}>
          {detail.name}
        </h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'baseline' }}>
          <a href={`mailto:${detail.email}`} className="pn-mono" style={{ fontSize: '13px', color: 'var(--ad-fg-muted)', textDecoration: 'none' }}>
            {detail.email}
          </a>
          {detail.phone && (
            <a href={`tel:${detail.phone}`} className="pn-mono" style={{ fontSize: '13px', color: 'var(--ad-fg-muted)', textDecoration: 'none' }}>
              {detail.phone}
            </a>
          )}
          <Badge tone="gold" bracketed>
            {detail.total_orders} sipariş
          </Badge>
        </div>
      </div>

      {/* Metrikler */}
      <div className="customer-metrics" style={{ marginBottom: '24px' }}>
        <MetricCard label="Toplam Sipariş" value={detail.total_orders} />
        <MetricCard label="Toplam Ciro" value={formatPrice(detail.total_revenue)} valueGold hint="İptal/iade hariç" />
        <MetricCard label="Ortalama Sepet" value={formatPrice(detail.avg_order_value)} />
        <MetricCard
          label="İlk Sipariş"
          value={new Date(detail.first_order_at).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}
          hint={`Son: ${new Date(detail.last_order_at).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}`}
        />
      </div>

      {/* Admin notları */}
      <div className="pn-card" style={{ marginBottom: '20px' }}>
        <p className="pn-eyebrow-muted" style={{ marginBottom: '6px' }}>Müşteri Notları</p>
        <p className="pn-page-sub" style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', margin: '0 0 14px' }}>
          Yalnız admin görür. Müşteri arşivi için kısa kayıtlar (özel istek, iletişim notu, sorunlar).
        </p>
        <CustomerNotes customerEmail={email.toLowerCase()} initial={notes} />
      </div>

      {/* 2 sütun — Siparişler / Adresler */}
      <div className="customer-grid">

        {/* Siparişler tablosu */}
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '12px' }}>
            <p className="pn-eyebrow-muted">Siparişler · {detail.orders.length}</p>
          </div>
          <AdminDesktopTable>
            <div className="pn-table-wrap">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Sipariş No</th>
                    <th>Durum</th>
                    <th className="is-right">Adet</th>
                    <th className="is-right">Tutar</th>
                    <th className="is-right">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link
                          href={`/admin/siparisler/${o.order_number}`}
                          className="pn-mono"
                          style={{ fontSize: '12px', color: 'var(--ad-gold-deep)', letterSpacing: '0.06em', textDecoration: 'none', fontWeight: 500 }}
                        >
                          {o.order_number}
                        </Link>
                      </td>
                      <td><StatusBadge value={o.status} /></td>
                      <td className="is-right pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-muted)' }}>
                        {o.item_count}
                      </td>
                      <td className="is-right">
                        <span className="pn-display" style={{ fontSize: '15px', fontWeight: 500 }}>
                          {formatPrice(o.total_amount)}
                        </span>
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
            {detail.orders.map((o) => (
              <AdminMobileCard key={o.id}>
                <AdminMobileCardHead
                  title={
                    <Link href={`/admin/siparisler/${o.order_number}`} className="pn-order-link">
                      {o.order_number}
                    </Link>
                  }
                  aside={<StatusBadge value={o.status} />}
                />
                <AdminMobileMetaGrid
                  items={[
                    { label: 'Tutar', value: formatPrice(o.total_amount), align: 'right' },
                    { label: 'Adet', value: o.item_count, align: 'right' },
                    {
                      label: 'Tarih',
                      value: new Date(o.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                    },
                  ]}
                />
              </AdminMobileCard>
            ))}
          </AdminMobileCards>
        </div>

        {/* Adresler */}
        <div>
          <p className="pn-eyebrow-muted" style={{ marginBottom: '12px' }}>
            Adresler · {detail.addresses.length}
          </p>
          {detail.addresses.length === 0 ? (
            <div className="pn-empty">
              <p className="pn-empty-hint">Adres kaydı yok.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {detail.addresses.map((a, i) => (
                <div key={i} className="pn-card pn-card-sm" style={{ padding: '14px' }}>
                  <p style={{ color: 'var(--ad-fg)', fontSize: '13px', margin: '0 0 4px', fontWeight: 500 }}>
                    {a.full_name}
                  </p>
                  <p style={{ color: 'var(--ad-fg-muted)', fontSize: '12px', lineHeight: 1.6, margin: 0 }}>
                    {a.address_line1}{a.address_line2 ? `, ${a.address_line2}` : ''}
                    <br />
                    {a.district}, {a.city}{a.postal_code ? ` ${a.postal_code}` : ''}
                  </p>
                  <p className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', marginTop: '6px', letterSpacing: '0.05em' }}>
                    {a.phone}
                  </p>
                  <p className="pn-mono" style={{ fontSize: '9.5px', color: 'var(--ad-fg-faint)', marginTop: '6px', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                    Son: {new Date(a.last_used_at).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
