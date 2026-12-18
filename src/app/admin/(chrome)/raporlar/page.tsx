import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { parseAdminBrandFilter } from '@/lib/admin-data'
import { parseMonthYearParams } from '@/lib/datetime'
import { getMonthlyReport, paymentMethodLabelTr } from '@/lib/monthly-report'
import { formatPrice } from '@/types'
import { MetricCard } from '@/components/admin/dashboard/MetricCard'

const BRAND_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'drsenol', label: 'Dr. Şenol' },
  { value: 'goldylium', label: 'Goldylium' },
] as const

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
]

type SP = Promise<{ year?: string; month?: string; brand?: string }>

export default async function AdminMonthlyReportsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const { year, month } = parseMonthYearParams(sp.year, sp.month)
  const brand = parseAdminBrandFilter(sp.brand)
  const report = await getMonthlyReport({ year, month, brand })

  const maxDailyRev = Math.max(...report.daily.map((d) => d.revenue), 1)
  const csvSp = new URLSearchParams()
  csvSp.set('year', String(year))
  csvSp.set('month', String(month))
  if (sp.brand) csvSp.set('brand', sp.brand)
  csvSp.set('format', 'csv')
  const csvHref = `/api/admin/reports/monthly?${csvSp.toString()}`

  const yearOptions = Array.from({ length: 6 }, (_, i) => year - 2 + i).filter((y) => y >= 2024)

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <p className="pn-eyebrow" style={{ marginBottom: '12px' }}>Raporlama</p>
        <h1 className="pn-display" style={{ fontSize: '28px', fontWeight: 500, lineHeight: 1.1, color: 'var(--ad-fg)', margin: 0 }}>
          Aylık Rapor
        </h1>
        <p style={{ color: 'var(--ad-fg-muted)', fontSize: '13px', margin: '8px 0 0' }}>
          {report.monthLabel} · takvim ayı (TSİ) · test siparişleri ciro ve geçerli sipariş sayısına dahil değil
        </p>
        {report.excludedTestOrderCount > 0 ? (
          <p className="pn-mono" style={{ fontSize: '11px', color: 'var(--ad-fg-faint)', margin: '8px 0 0' }}>
            Bu ay hariç tutulan test siparişi: {report.excludedTestOrderCount}
          </p>
        ) : null}
      </div>

      {/* Filtreler */}
      <form method="get" className="pn-card" style={{ marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
        <div>
          <label className="pn-label" htmlFor="report-month">Ay</label>
          <select id="report-month" name="month" defaultValue={String(month)} className="pn-select">
            {MONTHS_TR.map((label, idx) => (
              <option key={label} value={String(idx + 1)}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="pn-label" htmlFor="report-year">Yıl</label>
          <select id="report-year" name="year" defaultValue={String(year)} className="pn-select">
            {yearOptions.map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="pn-label" htmlFor="report-brand">Marka</label>
          <select id="report-brand" name="brand" defaultValue={sp.brand ?? ''} className="pn-select">
            {BRAND_FILTERS.map((f) => (
              <option key={f.value || 'all'} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="pn-btn pn-btn-primary pn-btn-sm">Göster</button>
        <a href={csvHref} className="pn-btn pn-btn-secondary pn-btn-sm">CSV indir</a>
      </form>

      <div className="an-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <style>{`
          @media (max-width: 1024px) { .an-grid { grid-template-columns: repeat(2, 1fr) !important; } }
          @media (max-width: 540px)  { .an-grid { grid-template-columns: 1fr !important; } }
        `}</style>
        <MetricCard label="Geçerli sipariş" value={report.validOrderCount} hint="Test / iptal / iade hariç" />
        <MetricCard label="Geçerli ciro" value={formatPrice(report.validRevenue)} valueGold hint="İptal ve iade hariç" />
        <MetricCard label="Ortalama sepet" value={formatPrice(report.avgOrderValue)} hint="Geçerli siparişler" />
        <MetricCard
          label="İptal / iade"
          value={`${report.cancelledCount} / ${report.refundedCount}`}
          hint={`${formatPrice(report.cancelledAmount)} · ${formatPrice(report.refundedAmount)}`}
        />
      </div>

      <div className="pn-card" style={{ marginBottom: '20px' }}>
        <p className="pn-eyebrow-muted" style={{ marginBottom: '16px' }}>Günlük dağılım</p>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '140px' }}>
          {report.daily.map((d) => {
            const h = (d.revenue / maxDailyRev) * 100
            return (
              <div
                key={d.date}
                title={`${d.date.slice(8)} · ${d.order_count} sipariş · ${formatPrice(d.revenue)}`}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}
              >
                <span
                  style={{
                    width: '100%',
                    minHeight: d.revenue > 0 ? '2px' : 0,
                    height: `${h}%`,
                    backgroundColor: d.revenue > 0 ? 'var(--ad-gold)' : 'var(--ad-line-faint)',
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>

      <div className="report-split-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <style>{`
          @media (max-width: 900px) { .report-split-grid { grid-template-columns: 1fr !important; } }
        `}</style>
        <div className="pn-card">
          <p className="pn-eyebrow-muted" style={{ marginBottom: '12px' }}>Ödeme yöntemi</p>
          <table className="pn-table">
            <thead>
              <tr>
                <th>Yöntem</th>
                <th className="is-right">Sipariş</th>
                <th className="is-right">Ciro</th>
              </tr>
            </thead>
            <tbody>
              {report.byPaymentMethod.length === 0 ? (
                <tr><td colSpan={3} style={{ color: 'var(--ad-fg-faint)' }}>Veri yok</td></tr>
              ) : report.byPaymentMethod.map((row) => (
                <tr key={row.payment_method}>
                  <td>{paymentMethodLabelTr(row.payment_method)}</td>
                  <td className="is-right">{row.order_count}</td>
                  <td className="is-right">{formatPrice(row.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pn-card">
          <p className="pn-eyebrow-muted" style={{ marginBottom: '12px' }}>En çok satan ürünler</p>
          <table className="pn-table">
            <thead>
              <tr>
                <th>Ürün</th>
                <th className="is-right">Adet</th>
                <th className="is-right">Ciro</th>
              </tr>
            </thead>
            <tbody>
              {report.topProducts.length === 0 ? (
                <tr><td colSpan={3} style={{ color: 'var(--ad-fg-faint)' }}>Veri yok</td></tr>
              ) : report.topProducts.map((p) => (
                <tr key={p.product_id ?? p.product_name}>
                  <td>
                    {p.product_slug ? (
                      <Link href={`/admin/urunler/${p.product_id}`} style={{ color: 'var(--ad-fg)', textDecoration: 'none' }}>
                        {p.product_name}
                      </Link>
                    ) : p.product_name}
                  </td>
                  <td className="is-right">{p.units}</td>
                  <td className="is-right">{formatPrice(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}