// ═══════════════════════════════════════════════════════════════
// PATCH/DELETE /api/admin/admin-notes/[id]
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import {
  deleteAdminNote,
  sanitizeChecklistInput,
  updateAdminNote,
} from '@/lib/admin-notes'
import { datetimeLocalTrToIso, presetRemindIstanbulClock, presetRemindPlusHours } from '@/lib/admin-notes-datetime'

interface PatchBody {
  title?: string | null
  content?: string | null
  checklist?: unknown
  remind_at?: string | null
  remind_at_local?: string | null
  is_pinned?: boolean
  reminder_action?: 'complete' | 'snooze_1h' | 'snooze_tomorrow' | 'clear_done'
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { id } = await params
  if (!id) return NextResponse.json({ ok: false, message: 'Geçersiz id' }, { status: 400 })

  let body: PatchBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const patch: Parameters<typeof updateAdminNote>[2] = {}

  if ('title' in body) patch.title = body.title ?? null
  if ('content' in body) patch.content = body.content ?? null
  if ('checklist' in body) patch.checklist = sanitizeChecklistInput(body.checklist)
  if ('is_pinned' in body) patch.is_pinned = Boolean(body.is_pinned)

  if (body.reminder_action === 'complete') {
    patch.reminder_done_at = new Date().toISOString()
  } else if (body.reminder_action === 'clear_done') {
    patch.clear_reminder_done = true
  } else if (body.reminder_action === 'snooze_1h') {
    patch.remind_at = presetRemindPlusHours(1)
    patch.clear_reminder_done = true
  } else if (body.reminder_action === 'snooze_tomorrow') {
    patch.remind_at = presetRemindIstanbulClock(1, 9, 0)
    patch.clear_reminder_done = true
  } else if ('remind_at_local' in body) {
    patch.remind_at = body.remind_at_local ? datetimeLocalTrToIso(body.remind_at_local) : null
    if (patch.remind_at) patch.clear_reminder_done = true
  } else if ('remind_at' in body) {
    patch.remind_at = body.remind_at ?? null
    if (patch.remind_at) patch.clear_reminder_done = true
  }

  const { note, migrationPending } = await updateAdminNote(ctx.admin.email, id, patch)

  if (migrationPending) {
    return NextResponse.json({
      ok: false,
      message: 'Notlar tablosu henüz kurulmamış.',
      migrationPending: true,
    }, { status: 503 })
  }
  if (!note) return NextResponse.json({ ok: false, message: 'Güncellenemedi' }, { status: 404 })
  return NextResponse.json({ ok: true, note })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { id } = await params
  const result = await deleteAdminNote(ctx.admin.email, id)
  if (result.migrationPending) {
    return NextResponse.json({ ok: false, migrationPending: true }, { status: 503 })
  }
  if (!result.ok) return NextResponse.json({ ok: false, message: 'Silinemedi' }, { status: 404 })
  return NextResponse.json({ ok: true })
}