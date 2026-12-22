// ═══════════════════════════════════════════════════════════════
// POST /api/consent — pazarlama izni kaydı (ver / geri çek)
// ─ Pazarlama verildi: yeni (veya mevcut) subject_id'ye "açık" satırı
// ─ Geri çekildi: aynı subject_id'ye "kapalı" satırı; sonraki tüm sunucu
//   aktarımları bu satırı görüp durur.
// ─ Gövdeye kişisel veri girmez; IP / tarayıcı bilgisi saklanmaz.
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { CONSENT_POLICY_VERSION, readConsentFromCookieHeader, type ConsentSource } from '@/lib/consent'
import { recordConsentDecision } from '@/lib/consent-records'
import { isSameOriginRequest } from '@/lib/request-origin'

export const dynamic = 'force-dynamic'

const SOURCES: ReadonlySet<ConsentSource> = new Set([
  'banner_accept_all',
  'banner_reject_all',
  'preferences',
  'withdraw',
  'resync',
])

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz istek' }, { status: 400 })
  }

  const { analytics, marketing, source, version } = body
  if (
    typeof analytics !== 'boolean' ||
    typeof marketing !== 'boolean' ||
    typeof source !== 'string' ||
    !SOURCES.has(source as ConsentSource) ||
    version !== CONSENT_POLICY_VERSION
  ) {
    return NextResponse.json({ ok: false, message: 'Geçersiz tercih' }, { status: 400 })
  }

  const existing = readConsentFromCookieHeader(request.headers.get('cookie'))?.subjectId ?? null
  if (!marketing && !existing) {
    return NextResponse.json({ ok: true, subjectId: null })
  }

  const result = await recordConsentDecision({
    subjectId: existing,
    analytics,
    marketing,
    source: source as ConsentSource,
  })
  if (!result.ok) {
    return NextResponse.json({ ok: false, subjectId: null }, { status: 503 })
  }
  return NextResponse.json({ ok: true, subjectId: marketing ? result.subjectId : null })
}
