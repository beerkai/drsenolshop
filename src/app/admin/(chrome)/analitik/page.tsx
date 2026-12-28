import { requireAdmin } from '@/lib/admin-auth'
import { getAnalyticsSnapshot } from '@/lib/admin-data'
import { formatPrice } from '@/types'
import { MetricCard } from '@/components/admin/dashboard/MetricCard'
import { Sparkline } from '@/components/admin/ui/Sparkline'

export default async function AdminAnalyticsPage() {
  await requireAdmin()
  const snap = await getAnalyticsSnapshot()

  const dailyRevenue = snap.series30.map((d) => d.revenue)
  const dailyOrders = snap.series30.map((d) => d.orders)
  const maxRev = Math.max(...dailyRevenue, 1)

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">İçgörü</p>
        <h1 className="pn-display pn-page-title">Analitik</h1>
        <p className="pn-page-lead">
          Tüm zamanlar — test, iptal ve iade hariç sipariş ve ciro metrikleri.
        </p>
      </header>

      <div className="an-grid">
        <MetricCard label="Toplam Sipariş" value={snap.totalOrders} hint="Tüm zamanlar" />
        <MetricCard label="Toplam Ciro" value={formatPrice(snap.totalRevenue)} hint="İptal/iade hariç" />
        <MetricCard label="Tekil Müşteri" value={snap.totalCustomers} hint="Email bazında" />
        <MetricCard label="Ortalama Sepet" value={formatPrice(snap.avgOrderValue)} hint="Başarılı sipariş ort." />
      </div>

      <div className="pn-card">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '16px' }}>
          <p className="pn-eyebrow-muted">Son 30 Gün · Günlük Ciro</p>
          <span className="pn-mono" style={{ fontSize: '20px', fontWeight: 500, color: 'var(--ad-fg)' }}>
            {formatPrice(snap.series30.reduce((s, d) => s + d.revenue, 0))}
          </span>
        </div>

        <div className="pn-chart-scroll">
        <div className="pn-chart-bars" style={{ height: '160px', gap: '3px' }}>
          {snap.series30.map((d, i) => {
            const h = (d.revenue / maxRev) * 100
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }} title={`${d.date}: ${formatPrice(d.revenue)} · ${d.orders} sipariş`}>
                <span
                  style={{
                    width: '100%',
                    minHeight: d.revenue > 0 ? '2px' : '0',
                    height: `${h}%`,
                    backgroundColor: d.revenue === 0 ? 'var(--ad-line-faint)' : 'var(--ad-forest)',
                    opacity: d.revenue === 0 ? 0.4 : 1,
                  }}
                />
              </div>
            )
          })}
        </div>
        </div>

        <div className="pn-mono" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '11px', color: 'var(--ad-fg-faint)' }}>
          <span>{snap.series30[0]?.date.slice(5) ?? ''}</span>
          <span>{snap.series30[Math.floor(snap.series30.length / 2)]?.date.slice(5) ?? ''}</span>
          <span>{snap.series30[snap.series30.length - 1]?.date.slice(5) ?? ''}</span>
        </div>
      </div>

      <div className="pn-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <p className="pn-eyebrow-muted">Son 30 Gün · Günlük Sipariş Hacmi</p>
          <span className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-muted)' }}>
            toplam <strong style={{ color: 'var(--ad-fg)' }}>{snap.series30.reduce((s, d) => s + d.orders, 0)}</strong>
          </span>
        </div>
        <div className="pn-chart-scroll">
          <Sparkline data={dailyOrders} width={680} height={60} color="var(--ad-forest)" fillColor="var(--ad-forest)" />
        </div>
      </div>

      <div className="pn-card">
        <p className="pn-eyebrow-muted" style={{ marginBottom: '16px' }}>Sipariş Durum Dağılımı</p>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <StatRow label="Başarılı (paid/preparing/shipped/delivered)" value={snap.paidOrders} color="var(--ad-success)" />
          <StatRow label="İptal" value={snap.cancelledOrders} color="var(--ad-danger)" />
          <StatRow label="Diğer (pending vs.)" value={Math.max(0, snap.totalOrders - snap.paidOrders - snap.cancelledOrders)} color="var(--ad-fg-faint)" />
        </div>
      </div>
    </div>
  )
}

function StatRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <p className="pn-eyebrow-muted" style={{ margin: '0 0 6px' }}>
        {label}
      </p>
      <p className="pn-mono" style={{ fontSize: '28px', fontWeight: 500, color, margin: 0, lineHeight: 1 }}>
        {value}
      </p>
    </div>
  )
}
