import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { buildLedgerReport, parseLedgerReportParams, type LedgerReportMode } from '@/lib/ledger-report'
import { DefterReportsClient } from './DefterReportsClient'
import './defter-report-print.css'

type SP = Promise<{
  mode?: string
  date?: string
  from?: string
  to?: string
  year?: string
  month?: string
}>

export default async function DefterRaporlarPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const params = new URLSearchParams()
  if (sp.mode) params.set('mode', sp.mode)
  if (sp.date) params.set('date', sp.date)
  if (sp.from) params.set('from', sp.from)
  if (sp.to) params.set('to', sp.to)
  if (sp.year) params.set('year', sp.year)
  if (sp.month) params.set('month', sp.month)

  const parsed = parseLedgerReportParams(params)
  const mode: LedgerReportMode = !('error' in parsed) ? parsed.mode : 'live'

  let initial = null
  let loadError: string | null = null
  if (!('error' in parsed)) {
    try {
      const report = await buildLedgerReport(parsed)
      if (report.ok) initial = report
      else loadError = report.message
    } catch (e) {
      loadError = e instanceof Error ? e.message : 'Rapor yüklenemedi.'
    }
  } else {
    loadError = parsed.error
  }

  return (
    <div className="pn-page defter-raporlar-page" style={{ maxWidth: 'none' }}>
      <nav className="pn-crumb">
        <Link href="/admin/defter">Defter</Link>
        <span>›</span>
        <span className="pn-crumb__current">Raporlar</span>
      </nav>

      {loadError && !initial ? (
        <div className="pn-empty">
          <p className="pn-empty-title">Rapor yüklenemedi</p>
          <p className="pn-empty-hint">{loadError}</p>
        </div>
      ) : (
        <DefterReportsClient
          initialMode={mode}
          initialSearch={{
            date: sp.date,
            from: sp.from,
            to: sp.to,
            year: sp.year,
            month: sp.month,
          }}
          initialReport={initial}
        />
      )}
    </div>
  )
}