// ═══════════════════════════════════════════════════════════════
// Telefon widget — herkese açık özet istatistik (PII yok)
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { readWidgetStats, widgetStatsResponseHeaders } from '@/lib/site-pulse'

export const dynamic = 'force-dynamic'

export async function GET() {
  const body = await readWidgetStats()
  return NextResponse.json(body, { status: 200, headers: widgetStatsResponseHeaders() })
}