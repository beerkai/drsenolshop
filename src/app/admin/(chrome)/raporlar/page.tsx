import type { CSSProperties } from 'react'
import { requireAdmin } from '@/lib/admin-auth'
import { parseAdminBrandFilter } from '@/lib/admin-data'
import { parseMonthYearParams } from '@/lib/datetime'
import { getMonthlyReport } from '@/lib/monthly-report'
import { formatPrice } from '@/types'
import { MetricCard } from '@/components/admin/dashboard/MetricCard'
import { MonthlyReportFilterBar } from './MonthlyReportFilterBar'
import { PaymentMethodPanel, TopProductsPanel } from './MonthlyReportBreakdowns'
import './monthly-report.css'

type SP = Promise<{ year?: string; month?: string; brand?: string }>

export default async function AdminMonthlyReportsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const { year, month } = parseMonthYearParams(sp.year, sp.month)
  const brand = parseAdminBrandFilter(sp.brand)
  const report = await getMonthlyReport({ year, month, brand })

  const maxDailyRev = Math.max(...report.daily.map((d) => d.revenue), 1)
  const monthRevenueFromDaily = report.daily.reduce((s, d) => s + d.revenue, 0)
  const monthOrdersFromDaily = report.daily.reduce((s, d) => s + d.order_count, 0)
  const firstDay = report.daily[0]
  const midDay = report.daily[Math.floor(report.daily.length / 2)]
  const lastDay = report.daily[report.daily.length - 1]

  const csvSp = new URLSearchParams()
  csvSp.set('year', String(year))
  csvSp.set('month', String(month))
  if (sp.brand) csvSp.set('brand', sp.brand)
  csvSp.set('format', 'csv')
  const csvHref = `/api/admin/reports/monthly?${csvSp.toString()}`

  const yearOptions = Array.from({ length: 6 }, (_, i) => year - 2 + i).filter((y) => y >= 2024)

  return (
    <div className="pn-page monthly-report-page">
      <header className="pn-page-head">
        <div className="pn-page-head__main">
          <p className="pn-eyebrow">Raporlama</p>
          <h1 className="pn-display pn-page-title">Aylık Rapor</h1>
          <p className="pn-page-lead">
            {report.monthLabel} · takvim ayı (TSİ) · test siparişleri ciro ve geçerli sipariş sayısına dahil değil
          </p>
          {report.excludedTestOrderCount > 0 ? (
            <p className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-faint)', margin: '8px 0 0' }}>
              Bu ay hariç tutulan test siparişi: {report.excludedTestOrderCount}
            </p>
          ) : null}
        </div>
      </header>

      <MonthlyReportFilterBar
        month={month}
        year={year}
        brand={sp.brand ?? ''}
        yearOptions={yearOptions}
        csvHref={csvHref}
      />

      <section className="an-grid monthly-report-kpis" aria-label="Özet metrikler">
        <MetricCard label="Geçerli sipariş" value={report.validOrderCount} hint="Test / iptal / iade hariç" />
        <MetricCard label="Geçerli ciro" value={formatPrice(report.validRevenue)} hint="İptal ve iade hariç" />
        <MetricCard label="Ortalama sepet" value={formatPrice(report.avgOrderValue)} hint="Geçerli siparişler" />
        <MetricCard
          label="İptal / iade"
          value={`${report.cancelledCount} / ${report.refundedCount}`}
          hint={`${formatPrice(report.cancelledAmount)} · ${formatPrice(report.refundedAmount)}`}
        />
      </section>

      <section className="pn-card" aria-label="Günlük dağılım">
        <div className="monthly-report-section-head">
          <p className="pn-eyebrow-muted">Günlük dağılım</p>
          <div style={{ textAlign: 'right' }}>
            <div className="monthly-report-section-total">{formatPrice(monthRevenueFromDaily)}</div>
            <div className="monthly-report-section-sub">
              {monthOrdersFromDaily} sipariş
            </div>
          </div>
        </div>

        <div className="pn-chart-scroll monthly-report-chart__scroll">
          <div
            className="monthly-report-chart__bars"
            style={{ '--mr-days': report.daily.length } as CSSProperties}
          >
            {report.daily.map((d) => {
              const h = (d.revenue / maxDailyRev) * 100
              const hasRev = d.revenue > 0
              return (
                <div
                  key={d.date}
                  title={`${d.date.slice(8)} · ${d.order_count} sipariş · ${formatPrice(d.revenue)}`}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}
                >
                  <span
                    className={['monthly-report-chart__bar', !hasRev && 'is-zero'].filter(Boolean).join(' ')}
                    style={{
                      minHeight: hasRev ? '2px' : 0,
                      height: `${h}%`,
                    }}
                  />
                </div>
              )
            })}
          </div>
        </div>

        <div className="monthly-report-chart__axis">
          <span>{firstDay ? firstDay.date.slice(8) : '—'}</span>
          <span>{midDay ? midDay.date.slice(8) : '—'}</span>
          <span>{lastDay ? lastDay.date.slice(8) : '—'}</span>
        </div>
      </section>

      <div className="report-split-grid monthly-report-split" aria-label="Kırılımlar">
        <PaymentMethodPanel rows={report.byPaymentMethod} />
        <TopProductsPanel rows={report.topProducts} />
      </div>
    </div>
  )
}