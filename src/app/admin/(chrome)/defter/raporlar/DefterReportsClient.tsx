'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/types'
import { formatTimeTR, todayKeyTR, currentMonthYearTR } from '@/lib/datetime'
import {
  ledgerReportModeLabel,
  shouldPollLedgerReport,
  type LedgerReportMode,
  type LedgerReportSnapshot,
  formatEcommerceItemsList,
} from '@/lib/ledger-report'
import { formatPlateForDisplay } from '@/lib/ledger-input'
import { MetricCard } from '@/components/admin/dashboard/MetricCard'
import { DateField } from '@/components/admin/ui/DateField'
import { SelectField } from '@/components/admin/ui/SelectField'
import {
  DualSparkline,
  GuideCompareChart,
  PaymentChart,
  PrintPatternDefs,
  TrendChart,
} from './DefterReportVisuals'
import { DefterReportPrintView } from './DefterReportPrintView'
import './defter-report-print.css'

const POLL_MS = 18_000

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
]

interface Props {
  initialMode: LedgerReportMode
  initialSearch: {
    date?: string
    from?: string
    to?: string
    year?: string
    month?: string
  }
  initialReport: LedgerReportSnapshot | null
}

export function DefterReportsClient({ initialMode, initialSearch, initialReport }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [report, setReport] = useState<LedgerReportSnapshot | null>(initialReport)
  const [mode, setMode] = useState<LedgerReportMode>(initialMode)
  const [date, setDate] = useState(initialSearch.date ?? todayKeyTR())
  const [from, setFrom] = useState(initialSearch.from ?? todayKeyTR())
  const [to, setTo] = useState(initialSearch.to ?? todayKeyTR())
  const cur = currentMonthYearTR()
  const [year, setYear] = useState(Number(initialSearch.year) || cur.year)
  const [month, setMonth] = useState(Number(initialSearch.month) || cur.month)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<string | null>(initialReport?.generatedAt ?? null)
  const fingerprintRef = useRef(initialReport?.fingerprint ?? '')

  const queryString = useMemo(() => {
    const p = new URLSearchParams()
    p.set('mode', mode)
    if (mode === 'today') p.set('date', date)
    if (mode === 'range') {
      p.set('from', from)
      p.set('to', to)
    }
    if (mode === 'month') {
      p.set('year', String(year))
      p.set('month', String(month))
    }
    return p.toString()
  }, [mode, date, from, to, year, month])

  const syncUrl = useCallback(() => {
    startTransition(() => {
      router.replace(`/admin/defter/raporlar?${queryString}`)
    })
  }, [queryString, router, startTransition])

  const fetchReport = useCallback(async (silent = false) => {
    if (!silent) setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/defter/reports?${queryString}`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Rapor alınamadı.')
        return
      }
      const snap = data as LedgerReportSnapshot
      setReport(snap)
      setLastRefresh(snap.generatedAt)
      fingerprintRef.current = snap.fingerprint
    } catch {
      setError('Ağ hatası.')
    } finally {
      if (!silent) setBusy(false)
    }
  }, [queryString])

  useEffect(() => {
    void fetchReport()
    syncUrl()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mode/filters change
  }, [queryString])

  const pollScope = report
    ? shouldPollLedgerReport({ mode: report.mode, from: report.from, to: report.to })
    : false

  useEffect(() => {
    const onBeforePrint = () => document.body.classList.add('defter-report-printing')
    const onAfterPrint = () => document.body.classList.remove('defter-report-printing')
    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onAfterPrint)
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint)
      window.removeEventListener('afterprint', onAfterPrint)
      document.body.classList.remove('defter-report-printing')
    }
  }, [])

  useEffect(() => {
    if (!pollScope) return
    const tick = () => {
      if (document.visibilityState === 'hidden') return
      void fetchReport(true)
    }
    const id = setInterval(tick, POLL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') void fetchReport(true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [pollScope, fetchReport])

  function handlePrint() {
    window.print()
  }

  const summary = report?.summary
  const netSeries = report?.dailyTrend.map((d) => d.netToUs) ?? []
  const totalSeries = report?.dailyTrend.map((d) => d.totalSale) ?? []

  return (
    <div className="defter-reports-root">
      <PrintPatternDefs />
      <style>{REPORT_STYLES}</style>

      <header className="dr-no-print" style={{ marginBottom: 20 }}>
        <p className="pn-eyebrow" style={{ marginBottom: 12 }}>Defter · Raporlar</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <h1 className="pn-display" style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.1, margin: 0, color: 'var(--ad-fg)' }}>
              {report?.title ?? ledgerReportModeLabel(mode)}
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--ad-fg-muted)' }}>
              {report?.subtitle ?? 'Yerinde satış defteri · Europe/Istanbul'}
            </p>
            {lastRefresh ? (
              <p className="pn-mono" style={{ margin: '6px 0 0', fontSize: 10, color: 'var(--ad-fg-faint)', letterSpacing: '0' }}>
                Son güncelleme {formatTimeTR(lastRefresh)}
                {pollScope ? ' · canlı yenileme açık' : ''}
              </p>
            ) : null}
          </div>
          <div className="pn-toolbar" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={() => void fetchReport()} disabled={busy}>
              {busy ? 'Yükleniyor…' : 'Yenile'}
            </button>
            <button type="button" className="pn-btn pn-btn-primary pn-btn-sm" onClick={handlePrint}>
              PDF / Yazdır
            </button>
          </div>
        </div>
      </header>

      <div className="dr-no-print" style={{ marginBottom: 16 }}>
        <ModeTabs mode={mode} onChange={setMode} />
      </div>

      <div className="dr-no-print pn-card" style={{ marginBottom: 20, padding: 16 }}>
        {mode === 'today' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
            <div>
              <label className="pn-label" htmlFor="dr-day">Gün (günlük rapor)</label>
              <DateField id="dr-day" value={date} onChange={setDate} aria-label="Günlük rapor günü" />
            </div>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--ad-fg-muted)', maxWidth: 420 }}>
              Geçmiş bir gün seçerseniz o günün günlük raporu oluşturulur; e-ticaret detayı yalnızca günlük raporda
              gösterilir.
            </p>
          </div>
        )}
        {mode === 'range' && (
          <div className="pn-filter-bar" style={{ margin: 0, border: 'none', padding: 0, boxShadow: 'none' }}>
            <div>
              <label className="pn-label" htmlFor="dr-from">Başlangıç</label>
              <DateField id="dr-from" value={from} onChange={setFrom} aria-label="Rapor başlangıç" />
            </div>
            <div>
              <label className="pn-label" htmlFor="dr-to">Bitiş</label>
              <DateField id="dr-to" value={to} onChange={setTo} aria-label="Rapor bitiş" />
            </div>
          </div>
        )}
        {mode === 'month' && (
          <div className="pn-filter-bar" style={{ margin: 0, border: 'none', padding: 0, boxShadow: 'none' }}>
            <div>
              <label className="pn-label" htmlFor="dr-month">Ay</label>
              <SelectField
                id="dr-month"
                value={String(month)}
                allowEmpty={false}
                aria-label="Rapor ayı"
                onChange={(v) => setMonth(Number(v))}
                options={MONTHS_TR.map((label, i) => ({ value: String(i + 1), label }))}
              />
            </div>
            <div>
              <label className="pn-label" htmlFor="dr-year">Yıl</label>
              <SelectField
                id="dr-year"
                value={String(year)}
                allowEmpty={false}
                aria-label="Rapor yılı"
                onChange={(v) => setYear(Number(v))}
                options={Array.from({ length: 8 }, (_, i) => 2024 + i).map((yr) => ({
                  value: String(yr),
                  label: String(yr),
                }))}
              />
            </div>
          </div>
        )}
        {mode === 'live' && (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ad-fg-muted)' }}>
            Bugünün özet görünümü; sekme görünürken yaklaşık {Math.round(POLL_MS / 1000)} saniyede bir güncellenir.
            Plaka dökümü bu görünümde yer alır; e-ticaret detayı yalnızca <strong>Günlük rapor</strong> modundadır.
          </p>
        )}
      </div>

      {error ? (
        <p className="dr-no-print" role="alert" style={{ color: 'var(--ad-danger)', fontSize: 13 }}>{error}</p>
      ) : null}

      {!report || !summary ? (
        <p style={{ color: 'var(--ad-fg-faint)' }}>Veri yükleniyor…</p>
      ) : (
        <>
          <DefterReportPrintView report={report} />

          <div className="dr-screen-report">
          <div className="an-grid" style={{ marginBottom: 24 }}>
            <MetricCard label="Toplam satış" value={formatPrice(summary.totalSale)} valueGold hint={`${summary.entryCount} kayıt`} />
            <MetricCard label="Rehber komisyonu" value={formatPrice(summary.guideCommissionTotal)} hint="Rehberli satışlardan" />
            <MetricCard label="Bize kalan (net)" value={formatPrice(summary.netToUs)} hint="Toplam − komisyon" />
            <MetricCard
              label="Tahsilat / borç"
              value={`${formatPrice(summary.totalSale - summary.receivable)}`}
              hint={`Alacak ${formatPrice(summary.receivable)} · Rehber borcu ${formatPrice(summary.payable)}`}
            />
          </div>

          {report.dailyTrend.length > 1 ? (
            <div className="pn-card" style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                <p className="pn-eyebrow-muted" style={{ margin: 0 }}>Zaman içinde · toplam ve net</p>
                {report.dailyTrend.length <= 31 ? (
                  <DualSparkline netSeries={netSeries} totalSeries={totalSeries} width={Math.min(680, report.dailyTrend.length * 24)} />
                ) : null}
              </div>
              <TrendChart rows={report.dailyTrend} compact={report.dailyTrend.length > 20} />
            </div>
          ) : null}

          <div className="report-split-grid" style={{ marginBottom: 20 }}>
            <section className="pn-card" style={{ minWidth: 0 }}>
              <p className="pn-eyebrow-muted" style={{ marginBottom: 12 }}>Ödeme türü dağılımı</p>
              <PaymentChart rows={report.paymentBreakdown} />
            </section>
            <section className="pn-card" style={{ minWidth: 0 }}>
              <p className="pn-eyebrow-muted" style={{ marginBottom: 12 }}>Rehberli / rehbersiz</p>
              <GuideCompareChart rows={report.guideCompare} />
            </section>
          </div>

          <section className="pn-card dr-breakdown" style={{ marginBottom: 20 }}>
            <p className="pn-eyebrow-muted" style={{ marginBottom: 12 }}>Çalışan bazında</p>
            <BreakdownTable
              rows={report.byEmployee}
              emptyLabel="Bu dönemde çalışan atanmış kayıt yok."
            />
          </section>

          {report.mode !== 'today' && report.mode !== 'live' ? (
            <section className="pn-card dr-breakdown" style={{ marginBottom: 20 }}>
              <p className="pn-eyebrow-muted" style={{ marginBottom: 12 }}>Plaka · en yüksek ciro (ilk 15)</p>
              <BreakdownTable rows={report.byPlateTop} emptyLabel="Kayıt yok." showPlate />
            </section>
          ) : null}

          {report.daily ? <DailyReportSection daily={report.daily} showEcommerce={report.mode === 'today'} /> : null}
          </div>
        </>
      )}
    </div>
  )
}

function ModeTabs({ mode, onChange }: { mode: LedgerReportMode; onChange: (m: LedgerReportMode) => void }) {
  const tabs: { id: LedgerReportMode; label: string }[] = [
    { id: 'live', label: 'Canlı' },
    { id: 'today', label: 'Günlük rapor' },
    { id: 'range', label: 'Tarih aralığı' },
    { id: 'month', label: 'Bu ay' },
  ]
  return (
    <div className="dr-mode-tabs" role="tablist" aria-label="Rapor modu">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={mode === t.id}
          className={mode === t.id ? 'dr-mode-tab is-active' : 'dr-mode-tab'}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function BreakdownTable({
  rows,
  emptyLabel,
  showPlate,
}: {
  rows: { label: string; count: number; totalSale: number; guideCommission: number; netToUs: number }[]
  emptyLabel: string
  showPlate?: boolean
}) {
  if (rows.length === 0) {
    return <p style={{ color: 'var(--ad-fg-faint)', fontSize: 13, margin: 0 }}>{emptyLabel}</p>
  }
  return (
    <div className="pn-table-wrap">
      <table className="pn-table dr-table">
        <thead>
          <tr>
            <th>{showPlate ? 'Plaka' : 'Çalışan'}</th>
            <th className="is-right">Kayıt</th>
            <th className="is-right">Satış</th>
            <th className="is-right">Komisyon</th>
            <th className="is-right">Net</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td className={showPlate ? 'dr-plate-cell pn-mono' : ''}>{r.label}</td>
              <td className="is-right">{r.count}</td>
              <td className="is-right">{formatPrice(r.totalSale)}</td>
              <td className="is-right">{formatPrice(r.guideCommission)}</td>
              <td className="is-right">{formatPrice(r.netToUs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DailyReportSection({
  daily,
  showEcommerce,
}: {
  daily: NonNullable<LedgerReportSnapshot['daily']>
  showEcommerce: boolean
}) {
  return (
    <section className="dr-daily-section pn-card" style={{ marginBottom: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <p className="pn-eyebrow-muted" style={{ marginBottom: 6 }}>Günlük rapor detayı</p>
        <h2 className="pn-display" style={{ fontSize: 22, margin: 0, color: 'var(--ad-fg)' }}>
          {daily.dateLabel}
        </h2>
        {daily.isHistoricalDailyReport ? (
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--ad-warning)' }}>
            Bu, seçilen gün için oluşturulmuş geçmiş tarihli günlük rapordur (bugün raporu formatında). E-ticaret detayı
            bu rapora özeldir; diğer özet modlarda gösterilmez.
          </p>
        ) : (
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--ad-fg-muted)' }}>
            {showEcommerce
              ? 'Plaka özetleri, satır dökümü ve (varsa) e-ticaret detayı bu günlük raporda yer alır.'
              : 'Plaka özetleri ve satır dökümü canlı görünümde yer alır. E-ticaret yalnızca günlük rapordadır.'}
          </p>
        )}
      </div>

      <section style={{ marginBottom: 20 }}>
        <p className="pn-eyebrow-muted" style={{ marginBottom: 10 }}>Plaka özeti</p>
        <BreakdownTable rows={daily.plates} emptyLabel="Bu gün plaka kaydı yok." showPlate />
      </section>

      {showEcommerce && daily.ecommerce ? (
        <section className="dr-ecommerce dr-page-break-before" style={{ marginBottom: 20 }}>
          <p className="pn-eyebrow-muted" style={{ marginBottom: 8 }}>E-ticaret (drsenol.shop) · yalnızca günlük rapor</p>
          <p style={{ margin: '0 0 12px', fontSize: 13 }}>
            {daily.ecommerce.orderCount} sipariş · {formatPrice(daily.ecommerce.totalRevenue)} (test / iptal / iade hariç)
          </p>
          <div className="pn-table-wrap">
            <table className="pn-table dr-table">
              <thead>
                <tr>
                  <th>Sipariş</th>
                  <th>Saat</th>
                  <th>Müşteri</th>
                  <th>Ürünler</th>
                  <th className="is-right">Adet</th>
                  <th className="is-right">Tutar</th>
                  <th>Ödeme</th>
                </tr>
              </thead>
              <tbody>
                {daily.ecommerce.orders.map((o) => (
                  <tr key={o.order_number}>
                    <td className="pn-mono" style={{ fontSize: 11 }}>{o.order_number}</td>
                    <td>{formatTimeTR(o.created_at)}</td>
                    <td>{o.customer_name || '—'}</td>
                    <td className="dr-ecom-products">{formatEcommerceItemsList(o.items)}</td>
                    <td className="is-right">{o.item_count > 0 ? o.item_count : '—'}</td>
                    <td className="is-right">{formatPrice(o.total_amount)}</td>
                    <td>{o.payment_label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : showEcommerce ? (
        <p style={{ fontSize: 13, color: 'var(--ad-fg-faint)', marginBottom: 20 }}>Bu gün için e-ticaret siparişi yok.</p>
      ) : null}

      <section>
        <p className="pn-eyebrow-muted" style={{ marginBottom: 10 }}>Gün içi kayıtlar</p>
        {daily.entries.length === 0 ? (
          <p style={{ color: 'var(--ad-fg-faint)', fontSize: 13 }}>Kayıt yok.</p>
        ) : (
          <div className="pn-table-wrap dr-entry-table-wrap">
            <table className="pn-table dr-table dr-entry-table">
              <thead>
                <tr>
                  <th>Saat</th>
                  <th>Plaka</th>
                  <th>Çalışan</th>
                  <th>Ödeme</th>
                  <th className="is-right">Satış</th>
                  <th className="is-right">Kom.</th>
                  <th>Rehber</th>
                  <th>Not</th>
                </tr>
              </thead>
              <tbody>
                {daily.entries.map((e) => (
                  <tr key={e.id}>
                    <td>{e.entry_time?.slice(0, 5) ?? '—'}</td>
                    <td className="pn-mono dr-plate-cell">{formatPlateForDisplay(e.plate)}</td>
                    <td>{e.employee_name ?? '—'}</td>
                    <td>{e.payment_method === 'card' ? 'Kart' : 'Nakit'}</td>
                    <td className="is-right">{formatPrice(Number(e.sale_amount))}</td>
                    <td className="is-right">
                      {e.has_guide && e.guide_commission != null ? formatPrice(Number(e.guide_commission)) : '—'}
                    </td>
                    <td>{e.has_guide ? (e.guide_paid ? 'Ödendi' : 'Borç') : '—'}</td>
                    <td className="dr-note-cell">{e.notes ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}

const REPORT_STYLES = `
.defter-reports-root .dr-mode-tabs {
  display: flex; flex-wrap: wrap; gap: 8px;
}
.defter-reports-root .dr-mode-tab {
  border: 1px solid var(--ad-line);
  background: var(--ad-surface-2);
  color: var(--ad-fg-muted);
  font-size: 12px;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  font-family: var(--ad-font-ui), system-ui, sans-serif;
  letter-spacing: 0.06em;
}
.defter-reports-root .dr-mode-tab.is-active {
  background: var(--ad-forest);
  color: var(--ad-on-primary);
  border-color: var(--ad-forest);
}
.dr-trend-bars {
  display: flex; align-items: flex-end; gap: 5px; min-width: min(100%, 640px);
}
.dr-trend-col { flex: 1 1 8px; min-width: 6px; max-width: 28px; display: flex; flex-direction: column; align-items: center; }
.dr-trend-stack { display: flex; flex-direction: column; justify-content: flex-end; width: 100%; }
.dr-bar { display: block; width: 100%; }
.dr-bar-net { background: var(--ad-gold-deep); }
.dr-bar-commission { background: repeating-linear-gradient(135deg, var(--ad-fg-faint) 0 2px, transparent 2px 5px); opacity: 0.85; }
.dr-legend { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px; font-size: 11px; color: var(--ad-fg-muted); }
.dr-swatch { display: inline-block; width: 14px; height: 10px; margin-right: 6px; vertical-align: middle; border: 1px solid rgba(0,0,0,0.25); }
.dr-swatch-net { background: var(--ad-gold-deep); }
.dr-swatch-comm { background: repeating-linear-gradient(135deg, #666 0 1px, transparent 1px 3px); }
.dr-swatch-cash { background: #fff; }
.dr-swatch-card { background: repeating-linear-gradient(90deg, #000 0 2px, #fff 2px 4px); }
.dr-swatch-guided { background: #333; }
.dr-swatch-unguided { background: #fff; border: 1px solid #333; }
.dr-hbars { display: flex; flex-direction: column; gap: 14px; }
.dr-hbar-meta { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; font-size: 13px; }
.dr-hbar-track { height: 10px; background: var(--ad-line-faint); border-radius: 2px; overflow: hidden; border: 1px solid var(--ad-line); }
.dr-hbar-fill { display: block; height: 100%; min-width: 2px; background: #000; }
.dr-hbar-fill-cash { background: #fff; box-shadow: inset 0 0 0 1px #000; }
.dr-hbar-fill-card { background: repeating-linear-gradient(90deg, #000 0 3px, #fff 3px 6px); }
.dr-hbar-fill-guided { background: #222; }
.dr-hbar-fill-unguided { background: repeating-linear-gradient(45deg, #ccc, #ccc 2px, #fff 2px 4px); }
.dr-guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.dr-plate-cell { letter-spacing: 0.04em; font-size: 12px; }
.dr-note-cell { max-width: 180px; font-size: 12px; color: var(--ad-fg-muted); word-break: break-word; }
.dr-ecom-products { max-width: 280px; font-size: 12px; line-height: 1.45; word-break: break-word; }
@media (max-width: 767px) {
  .defter-reports-root .an-grid { grid-template-columns: repeat(2, 1fr) !important; }
  .dr-entry-table-wrap { margin: 0 -16px; }
  .dr-entry-table { font-size: 11px; }
  .dr-note-cell { display: none; }
  .dr-entry-table th:last-child, .dr-entry-table td:last-child { display: none; }
  .dr-ecom-products { max-width: 140px; font-size: 11px; }
}
@media print {
  .pn-topbar, .pn-sidebar, .pn-mobile-tabbar, .pn-pwa-install, .pn-toaster, .defter-raporlar-page > nav {
    display: none !important;
  }
  .defter-reports-root .dr-no-print { display: none !important; }
  .defter-reports-root .dr-screen-report { display: none !important; }
  .defter-reports-root .dr-print-root {
    display: block !important;
    visibility: visible !important;
    color: #000;
    background: #fff;
  }
  .defter-reports-root .dr-print-root.dr-print--fill-page {
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
  }
  body.defter-report-printing .defter-reports-root .dr-no-print,
  body.defter-report-printing .defter-reports-root .dr-screen-report {
    display: none !important;
  }
  body.defter-report-printing .defter-reports-root .dr-print-root {
    display: block !important;
  }
  body.defter-report-printing .defter-reports-root .dr-print-root.dr-print--fill-page {
    display: flex !important;
    flex-direction: column !important;
  }
}
`