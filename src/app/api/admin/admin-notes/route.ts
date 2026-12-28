// ═══════════════════════════════════════════════════════════════
// GET/POST /api/admin/admin-notes
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import {
  createAdminNote,
  listAdminNotes,
  sanitizeChecklistInput,
  type AdminNotesFilter,
} from '@/lib/admin-notes'
import { datetimeLocalTrToIso } from '@/lib/admin-notes-datetime'

function parseFilter(raw: string | null): AdminNotesFilter {
  if (raw === 'reminders' || raw === 'pinned') return raw
  return 'all'
}

export async function GET(request: Request) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const filter = parseFilter(searchParams.get('filter'))
  const result = await listAdminNotes(ctx.admin.email, filter)
  return NextResponse.json({
    ok: true,
    notes: result.notes,
    ...(result.migrationPending ? { migrationPending: true } : {}),
  })
}

interface PostBody {
  title?: string | null
  content?: string | null
  checklist?: unknown
  remind_at?: string | null
  remind_at_local?: string | null
  is_pinned?: boolean
}

export async function POST(request: Request) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  let body: PostBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  let remindAt: string | null = null
  if (body.remind_at_local) remindAt = datetimeLocalTrToIso(body.remind_at_local)
  else if (body.remind_at) remindAt = body.remind_at

  const { note, migrationPending } = await createAdminNote(ctx.admin.email, {
    title: body.title ?? null,
    content: body.content ?? null,
    checklist: sanitizeChecklistInput(body.checklist),
    remind_at: remindAt,
    is_pinned: body.is_pinned,
  })

  if (migrationPending) {
    return NextResponse.json({
      ok: false,
      message: 'Notlar tablosu henüz kurulmamış. Supabase migrationını çalıştırın.',
      migrationPending: true,
    }, { status: 503 })
  }
  if (!note) return NextResponse.json({ ok: false, message: 'Kayıt başarısız' }, { status: 500 })
  return NextResponse.json({ ok: true, note })
}