// ═══════════════════════════════════════════════════════════════
// GET /api/admin/defter/reports — defter rapor özet verisi (salt okuma)
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { buildLedgerReport, parseLedgerReportParams } from '@/lib/ledger-report'

export async function GET(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const url = new URL(request.url)
  const parsed = parseLedgerReportParams(url.searchParams)
  if ('error' in parsed) {
    return NextResponse.json({ ok: false, message: parsed.error }, { status: 400 })
  }

  try {
    const report = await buildLedgerReport(parsed)
    if (!report.ok) {
      return NextResponse.json(report, { status: 503 })
    }
    return NextResponse.json(report, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Rapor oluşturulamadı.'
    console.error('[defter/reports]', message)
    return NextResponse.json({ ok: false, message }, { status: 500 })
  }
}