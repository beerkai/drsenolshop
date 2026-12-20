'use client'

import { formatPrice } from '@/types'
import { formatTimeTR } from '@/lib/datetime'
import {
  defterPrintDensity,
  defterPrintFillPage,
  defterPrintNarrative,
  defterPrintPageRule,
  defterPrintTrendBuckets,
  type DefterPrintDensity,
} from '@/lib/defter-print-layout'
import {
  formatEcommerceItemsList,
  ledgerReportModeLabel,
  type LedgerReportSnapshot,
  type NamedBreakdownRow,
} from '@/lib/ledger-report'
import { formatPlateForDisplay } from '@/lib/ledger-input'
import {
  GuideCompareChart,
  PaymentChart,
  PrintPatternDefs,
  TrendChart,
} from './DefterReportVisuals'

interface Props {
  report: LedgerReportSnapshot
}

export function DefterReportPrintView({ report }: Props) {
  const pageRule = defterPrintPageRule(report)
  const density = defterPrintDensity(report)
  const fillPage = defterPrintFillPage(report)
  const summary = report.summary
  const showDailyDetail = report.daily != null
  const showPlateTop = !showDailyDetail && report.byPlateTop.length > 0
  const trend = defterPrintTrendBuckets(report.dailyTrend)
  const trendRows = trend.buckets.map((b) => ({
    date: b.key,
    entryCount: b.entryCount,
    totalSale: b.totalSale,
    guideCommission: b.guideCommission,
    netToUs: b.netToUs,
  }))
  const trendLabels = trend.buckets.map((b) => b.label)
  const trendTitle =
    trend.grain === 'month' ? 'Aylık satış trendi' : trend.grain === 'week' ? 'Haftalık satış trendi' : 'Günlük satış trendi'

  const fewRecords =
    fillPage &&
    (report.daily?.entries.length ?? 0) > 0 &&
    (report.daily?.entries.length ?? 0) <= 8 &&
    !(report.daily?.ecommerce?.orders.length)
  const rootClass = [
    'dr-print-root',
    pageRule === 'single' ? 'dr-print--single' : 'dr-print--multi',
    `dr-print--${density}`,
    fillPage ? 'dr-print--fill-page' : '',
    fewRecords ? 'dr-print--few' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={rootClass}>
      <PrintPatternDefs />

      <header className="dr-p-header">
        <div className="dr-p-brand">
          <span className="dr-p-eyebrow">Dr. Şenol Shop · Yerinde satış defteri</span>
          <h1 className="dr-p-title">{report.title}</h1>
          <p className="dr-p-sub">{report.subtitle}</p>
        </div>
        <div className="dr-p-meta">
          <p className="dr-p-mono">Oluşturulma {formatTimeTR(report.generatedAt)}</p>
          <p className="dr-p-mono">
            {report.from === report.to ? report.from : `${report.from} → ${report.to}`}
          </p>
        </div>
      </header>

      <div className="dr-p-body">
      <section className="dr-p-kpi" aria-label="Özet rakamlar">
        <KpiCell label="Toplam satış" value={formatPrice(summary.totalSale)} hint={`${summary.entryCount} defter kaydı`} />
        <KpiCell
          label="Rehber komisyonu"
          value={formatPrice(summary.guideCommissionTotal)}
          hint={`${summary.guidedCount} rehberli · ${summary.unguidedCount} rehbersiz`}
        />
        <KpiCell label="Bize kalan (net)" value={formatPrice(summary.netToUs)} hint="Toplam − komisyon" emphasis />
      </section>

      <section className="dr-p-strip" aria-label="Tahsilat özeti">
        <StripItem label="Nakit ciro" value={formatPrice(summary.cashSale)} />
        <StripItem label="Kart ciro" value={formatPrice(summary.cardSale)} />
        <StripItem label="Müşteri alacağı" value={formatPrice(summary.receivable)} />
        <StripItem label="Rehber borcu" value={formatPrice(summary.payable)} />
      </section>

      <section className="dr-p-narrative" aria-label="Anlaşılır özet">
        <p>{defterPrintNarrative(report)}</p>
      </section>

      {pageRule === 'multi' && report.dailyTrend.length > 1 ? (
        <section className="dr-p-block dr-p-chart-block">
          <h2 className="dr-p-h2">{trendTitle}</h2>
          <TrendChart
            rows={trendRows}
            labels={trendLabels}
            compact={trendRows.length > 20}
            printLayout
          />
          {trend.grain !== 'day' ? (
            <table className="dr-p-table dr-p-trend-table">
              <thead>
                <tr>
                  <th>{trend.grain === 'month' ? 'Ay' : 'Hafta'}</th>
                  <th className="dr-p-num">Kayıt</th>
                  <th className="dr-p-num">Satış</th>
                  <th className="dr-p-num">Komisyon</th>
                  <th className="dr-p-num">Net</th>
                </tr>
              </thead>
              <tbody>
                {trend.buckets.map((b) => (
                  <tr key={b.key}>
                    <td>{b.label}</td>
                    <td className="dr-p-num">{b.entryCount}</td>
                    <td className="dr-p-num">{formatPrice(b.totalSale)}</td>
                    <td className="dr-p-num">{formatPrice(b.guideCommission)}</td>
                    <td className="dr-p-num">{formatPrice(b.netToUs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </section>
      ) : null}


      {pageRule === 'single' ? (
        <section className="dr-p-block">
          <h2 className="dr-p-h2">Ödeme ve rehber kırılımı</h2>
          <PaymentGuideCompactTable
            payment={report.paymentBreakdown}
            guide={report.guideCompare}
            totalSale={summary.totalSale}
          />
        </section>
      ) : (
        <section className="dr-p-duo">
          <ChartPanel title="Ödeme türü">
            <PaymentChart rows={report.paymentBreakdown} />
          </ChartPanel>
          <ChartPanel title="Rehberli / rehbersiz">
            <GuideCompareChart rows={report.guideCompare} />
          </ChartPanel>
        </section>
      )}

      {showDailyDetail && report.daily ? (
        <DailyPrintSections
          daily={report.daily}
          density={density}
          employees={report.byEmployee}
          pageRule={pageRule}
          fillPage={fillPage}
        />
      ) : (
        <>
          {report.byEmployee.length > 0 ? (
            <section className="dr-p-block dr-p-close-split">
              <h2 className="dr-p-h2">Çalışan bazında</h2>
              <BreakdownPrintTable rows={report.byEmployee} />
            </section>
          ) : null}
          {showPlateTop ? (
            <section className="dr-p-block dr-p-plate-block dr-p-close-split">
              <h2 className="dr-p-h2">Plaka · en yüksek ciro</h2>
              <PlatePrintColumns rows={report.byPlateTop} />
            </section>
          ) : null}
        </>
      )}
      </div>

      <footer className="dr-p-foot">
        <span>Yazdırma özeti · siyah-beyaz optimize</span>
        <span className="dr-p-mono">{ledgerReportModeLabel(report.mode)}</span>
      </footer>
    </div>
  )
}

function KpiCell({
  label,
  value,
  hint,
  emphasis,
}: {
  label: string
  value: string
  hint: string
  emphasis?: boolean
}) {
  return (
    <div className={emphasis ? 'dr-p-kpi-cell dr-p-kpi-cell--emph' : 'dr-p-kpi-cell'}>
      <span className="dr-p-kpi-label">{label}</span>
      <span className="dr-p-kpi-value">{value}</span>
      <span className="dr-p-kpi-hint">{hint}</span>
    </div>
  )
}

function StripItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="dr-p-strip-item">
      <span className="dr-p-strip-label">{label}</span>
      <span className="dr-p-strip-value">{value}</span>
    </div>
  )
}

function PaymentGuideCompactTable({
  payment,
  guide,
  totalSale,
}: {
  payment: LedgerReportSnapshot['paymentBreakdown']
  guide: LedgerReportSnapshot['guideCompare']
  totalSale: number
}) {
  const ciroBase = totalSale > 0 ? totalSale : 1
  return (
    <table className="dr-p-table dr-p-table--compact-split">
      <thead>
        <tr>
          <th>Kalem</th>
          <th className="dr-p-num">Kayıt</th>
          <th className="dr-p-num">Tutar</th>
          <th className="dr-p-num">Ciro %</th>
          <th className="dr-p-num">Komisyon</th>
        </tr>
      </thead>
      <tbody>
        {payment.map((r) => (
          <tr key={r.method}>
            <td>Ödeme · {r.label}</td>
            <td className="dr-p-num">{r.count}</td>
            <td className="dr-p-num">{formatPrice(r.totalSale)}</td>
            <td className="dr-p-num">{Math.round((r.totalSale / ciroBase) * 100)}%</td>
            <td className="dr-p-num">—</td>
          </tr>
        ))}
        {guide.map((r) => (
          <tr key={r.kind}>
            <td>Satış · {r.label}</td>
            <td className="dr-p-num">{r.count}</td>
            <td className="dr-p-num">{formatPrice(r.totalSale)}</td>
            <td className="dr-p-num">{Math.round((r.totalSale / ciroBase) * 100)}%</td>
            <td className="dr-p-num">
              {r.guideCommission > 0 ? formatPrice(r.guideCommission) : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="dr-p-block dr-p-mini-chart">
      <h2 className="dr-p-h2">{title}</h2>
      {children}
    </div>
  )
}

function PlatePrintColumns({ rows }: { rows: NamedBreakdownRow[] }) {
  const slice = rows.slice(0, 15)
  if (slice.length === 0) return <p className="dr-p-empty">Kayıt yok.</p>
  if (slice.length <= 7) return <BreakdownPrintTable rows={slice} showPlate />
  const mid = Math.ceil(slice.length / 2)
  return (
    <div className="dr-p-plate-cols">
      <BreakdownPrintTable rows={slice.slice(0, mid)} showPlate />
      <BreakdownPrintTable rows={slice.slice(mid)} showPlate />
    </div>
  )
}

function BreakdownPrintTable({
  rows,
  showPlate,
  limit,
}: {
  rows: NamedBreakdownRow[]
  showPlate?: boolean
  limit?: number
}) {
  const slice = limit != null ? rows.slice(0, limit) : rows
  if (slice.length === 0) return <p className="dr-p-empty">Kayıt yok.</p>
  return (
    <table className="dr-p-table">
      <thead>
        <tr>
          <th>{showPlate ? 'Plaka' : 'Çalışan'}</th>
          <th className="dr-p-num">Adet</th>
          <th className="dr-p-num">Satış</th>
          <th className="dr-p-num">Komisyon</th>
          <th className="dr-p-num">Net</th>
        </tr>
      </thead>
      <tbody>
        {slice.map((r) => (
          <tr key={r.key}>
            <td className={showPlate ? 'dr-p-plate' : ''}>{r.label}</td>
            <td className="dr-p-num">{r.count}</td>
            <td className="dr-p-num">{formatPrice(r.totalSale)}</td>
            <td className="dr-p-num">{formatPrice(r.guideCommission)}</td>
            <td className="dr-p-num">{formatPrice(r.netToUs)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function EntryPrintTable({
  rows,
  hideNotes,
  showNotes,
  compactLabels,
}: {
  rows: NonNullable<LedgerReportSnapshot['daily']>['entries']
  hideNotes?: boolean
  showNotes?: boolean
  compactLabels?: boolean
}) {
  const notesCol = showNotes && !hideNotes
  return (
    <table className="dr-p-table dr-p-table--entries">
      <thead>
        <tr>
          <th>Saat</th>
          <th>Plaka</th>
          <th>Çalışan</th>
          <th>Ödeme</th>
          <th className="dr-p-num">Satış</th>
          <th className="dr-p-num">Komisyon</th>
          <th>Rehber</th>
          {notesCol ? <th>Not</th> : null}
        </tr>
      </thead>
      <tbody>
        {rows.map((e) => (
          <tr key={e.id}>
            <td>{e.entry_time?.slice(0, 5) ?? '—'}</td>
            <td className="dr-p-plate">{formatPlateForDisplay(e.plate)}</td>
            <td>{compactLabels ? (e.employee_name ?? '—').split(' ')[0] : (e.employee_name ?? '—')}</td>
            <td>{e.payment_method === 'card' ? 'Kart' : 'Nakit'}</td>
            <td className="dr-p-num">{formatPrice(Number(e.sale_amount))}</td>
            <td className="dr-p-num">
              {e.has_guide && e.guide_commission != null
                ? formatPrice(Number(e.guide_commission))
                : '—'}
            </td>
            <td>{e.has_guide ? (e.guide_paid ? 'Ödendi' : 'Borç') : '—'}</td>
            {notesCol ? <td className="dr-p-note">{e.notes ?? ''}</td> : null}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function DailyPrintSections({
  daily,
  density,
  employees,
  pageRule,
  fillPage,
}: {
  daily: NonNullable<LedgerReportSnapshot['daily']>
  density: DefterPrintDensity
  employees: NamedBreakdownRow[]
  pageRule: 'single' | 'multi'
  fillPage: boolean
}) {
  const hideNotes = density !== 'comfortable'
  const ecomCompact = density !== 'comfortable'
  const paidCustomers = daily.entries.filter((e) => e.customer_paid).length
  const guided = daily.entries.filter((e) => e.has_guide)
  const paidGuides = guided.filter((e) => e.guide_paid).length
  const showNotes = daily.entries.some((e) => !!e.notes)

  return (
    <>
      <section className="dr-p-block">
        <div
          className={
            pageRule === 'single'
              ? `dr-p-duo-split${employees.length > 4 ? ' dr-p-duo-split--many-employees' : ''}`
              : undefined
          }
        >
          <div>
            <h2 className="dr-p-h2">Plaka özeti</h2>
            <BreakdownPrintTable rows={daily.plates} showPlate />
          </div>
          {employees.length > 0 ? (
            <div>
              <h2 className="dr-p-h2">Çalışan ({employees.length})</h2>
              <BreakdownPrintTable rows={employees} />
            </div>
          ) : null}
        </div>
      </section>

      {daily.ecommerce && daily.ecommerce.orders.length > 0 ? (
        <section className="dr-p-block dr-p-ecom">
          <h2 className="dr-p-h2">E-ticaret (drsenol.shop)</h2>
          <p className="dr-p-ecom-sum">
            {daily.ecommerce.orderCount} sipariş · {formatPrice(daily.ecommerce.totalRevenue)}
          </p>
          <table className="dr-p-table dr-p-table--ecom">
            <thead>
              <tr>
                <th>Sipariş</th>
                <th>Saat</th>
                {!ecomCompact ? <th>Müşteri</th> : null}
                <th>Ürünler</th>
                <th className="dr-p-num">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {daily.ecommerce.orders.map((o) => (
                <tr key={o.order_number}>
                  <td className="dr-p-mono dr-p-order-no">{o.order_number}</td>
                  <td>{formatTimeTR(o.created_at)}</td>
                  {!ecomCompact ? <td>{o.customer_name || '—'}</td> : null}
                  <td className="dr-p-ecom-items">{formatEcommerceItemsList(o.items)}</td>
                  <td className="dr-p-num">{formatPrice(o.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="dr-p-block dr-p-entries">
        <h2 className="dr-p-h2">Gün içi kayıtlar ({daily.entries.length})</h2>
        {daily.entries.length > 0 ? (
          <p className="dr-p-status-line">
            Müşteri ödedi {paidCustomers}/{daily.entries.length}
            {guided.length > 0 ? ` · rehbere ödendi ${paidGuides}/${guided.length}` : ''}
            {daily.entries.length - paidCustomers > 0
              ? ` · açık müşteri ${daily.entries.length - paidCustomers}`
              : ''}
          </p>
        ) : null}
        {daily.entries.length === 0 ? (
          <p className="dr-p-empty">Kayıt yok.</p>
        ) : pageRule === 'single' && daily.entries.length > 16 ? (
          <div className={fillPage ? 'dr-p-duo-split dr-p-entry-split dr-p-entry-fill' : 'dr-p-duo-split dr-p-entry-split'}>
            <EntryPrintTable rows={daily.entries.slice(0, Math.ceil(daily.entries.length / 2))} hideNotes compactLabels />
            <EntryPrintTable rows={daily.entries.slice(Math.ceil(daily.entries.length / 2))} hideNotes compactLabels />
          </div>
        ) : pageRule === 'single' ? (
          <div className="dr-p-entry-single">
            <EntryPrintTable rows={daily.entries} hideNotes={!showNotes} showNotes={showNotes} />
          </div>
        ) : (
          <EntryPrintTable rows={daily.entries} hideNotes={hideNotes} showNotes={!hideNotes} />
        )}
      </section>
    </>
  )
}