// ═══════════════════════════════════════════════════════════════
// Admin kişisel notları — sunucu-only, service_role
// ═══════════════════════════════════════════════════════════════

import { isMissingRelationError, logStoreError } from './db-errors'
import { getSupabaseAdmin, isSupabaseConfigured } from './supabase'

export interface AdminNoteChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface AdminNote {
  id: string
  owner_email: string
  title: string | null
  content: string | null
  checklist: AdminNoteChecklistItem[]
  remind_at: string | null
  reminder_done_at: string | null
  is_pinned: boolean
  created_at: string
  updated_at: string | null
}

export type AdminNotesFilter = 'all' | 'reminders' | 'pinned'

export interface AdminNotesListResult {
  notes: AdminNote[]
  migrationPending?: boolean
}

function normalizeChecklist(raw: unknown): AdminNoteChecklistItem[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const o = item as Record<string, unknown>
      const id = String(o.id ?? '').trim()
      const text = String(o.text ?? '').trim()
      if (!id || !text) return null
      return { id, text, done: Boolean(o.done) }
    })
    .filter((x): x is AdminNoteChecklistItem => x != null)
    .slice(0, 80)
}

function normalize(row: unknown): AdminNote {
  const r = row as Record<string, unknown>
  return {
    id: String(r.id),
    owner_email: String(r.owner_email),
    title: r.title != null && String(r.title).trim() ? String(r.title) : null,
    content: r.content != null ? String(r.content) : null,
    checklist: normalizeChecklist(r.checklist),
    remind_at: r.remind_at != null ? String(r.remind_at) : null,
    reminder_done_at: r.reminder_done_at != null ? String(r.reminder_done_at) : null,
    is_pinned: Boolean(r.is_pinned),
    created_at: String(r.created_at),
    updated_at: r.updated_at != null ? String(r.updated_at) : null,
  }
}

function sortNotes(notes: AdminNote[]): AdminNote[] {
  return [...notes].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
    const au = a.updated_at ?? a.created_at
    const bu = b.updated_at ?? b.created_at
    return bu.localeCompare(au)
  })
}

function applyClientFilter(notes: AdminNote[], filter: AdminNotesFilter): AdminNote[] {
  if (filter === 'pinned') return notes.filter((n) => n.is_pinned)
  if (filter === 'reminders') {
    return notes.filter((n) => n.remind_at != null && n.reminder_done_at == null)
  }
  return notes
}

export async function listAdminNotes(
  ownerEmail: string,
  filter: AdminNotesFilter = 'all',
): Promise<AdminNotesListResult> {
  if (!isSupabaseConfigured()) return { notes: [] }
  const supabase = getSupabaseAdmin()

  const { data, error, status } = await supabase
    .from('admin_notes')
    .select('*')
    .eq('owner_email', ownerEmail)
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    logStoreError('listAdminNotes', error, status)
    if (isMissingRelationError(error, status)) return { notes: [], migrationPending: true }
    return { notes: [] }
  }

  const notes = sortNotes(applyClientFilter((data ?? []).map(normalize), filter))
  return { notes }
}

export async function getAdminNote(ownerEmail: string, id: string): Promise<AdminNote | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = getSupabaseAdmin()
  const { data, error, status } = await supabase
    .from('admin_notes')
    .select('*')
    .eq('owner_email', ownerEmail)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    logStoreError('getAdminNote', error, status)
    return null
  }
  return data ? normalize(data) : null
}

export async function listDueAdminNoteReminders(ownerEmail: string): Promise<AdminNote[]> {
  if (!isSupabaseConfigured()) return []
  const supabase = getSupabaseAdmin()
  const now = new Date().toISOString()

  const { data, error, status } = await supabase
    .from('admin_notes')
    .select('*')
    .eq('owner_email', ownerEmail)
    .not('remind_at', 'is', null)
    .is('reminder_done_at', null)
    .lte('remind_at', now)
    .order('remind_at', { ascending: true })
    .limit(20)

  if (error) {
    logStoreError('listDueAdminNoteReminders', error, status)
    if (isMissingRelationError(error, status)) return []
    return []
  }
  return (data ?? []).map(normalize)
}

export function sanitizeChecklistInput(raw: unknown): AdminNoteChecklistItem[] {
  if (!Array.isArray(raw)) return []
  const out: AdminNoteChecklistItem[] = []
  for (const item of raw) {
    if (out.length >= 80) break
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const id = String(o.id ?? '').trim().slice(0, 64)
    const text = String(o.text ?? '').trim().slice(0, 500)
    if (!id || !text) continue
    out.push({ id, text, done: Boolean(o.done) })
  }
  return out
}

export async function createAdminNote(
  ownerEmail: string,
  input: {
    title?: string | null
    content?: string | null
    checklist?: AdminNoteChecklistItem[]
    remind_at?: string | null
    is_pinned?: boolean
  },
): Promise<{ note: AdminNote | null; migrationPending?: boolean }> {
  if (!isSupabaseConfigured()) return { note: null }
  const supabase = getSupabaseAdmin()
  const row = {
    owner_email: ownerEmail,
    title: input.title?.trim() ? input.title.trim().slice(0, 200) : null,
    content: input.content?.trim() ? input.content.trim().slice(0, 20000) : null,
    checklist: input.checklist ?? [],
    remind_at: input.remind_at ?? null,
    is_pinned: Boolean(input.is_pinned),
  }

  const { data, error, status } = await supabase.from('admin_notes').insert(row).select().single()
  if (error) {
    logStoreError('createAdminNote', error, status)
    if (isMissingRelationError(error, status)) return { note: null, migrationPending: true }
    return { note: null }
  }
  return { note: data ? normalize(data) : null }
}

export async function updateAdminNote(
  ownerEmail: string,
  id: string,
  patch: {
    title?: string | null
    content?: string | null
    checklist?: AdminNoteChecklistItem[]
    remind_at?: string | null
    reminder_done_at?: string | null
    is_pinned?: boolean
    clear_reminder_done?: boolean
  },
): Promise<{ note: AdminNote | null; migrationPending?: boolean }> {
  if (!isSupabaseConfigured()) return { note: null }
  const supabase = getSupabaseAdmin()

  const row: Record<string, unknown> = {}
  if ('title' in patch) {
    row.title = patch.title?.trim() ? patch.title.trim().slice(0, 200) : null
  }
  if ('content' in patch) {
    row.content = patch.content?.trim() ? patch.content.trim().slice(0, 20000) : null
  }
  if ('checklist' in patch) row.checklist = patch.checklist ?? []
  if ('remind_at' in patch) row.remind_at = patch.remind_at ?? null
  if ('reminder_done_at' in patch) row.reminder_done_at = patch.reminder_done_at ?? null
  if (patch.clear_reminder_done) row.reminder_done_at = null
  if ('is_pinned' in patch) row.is_pinned = Boolean(patch.is_pinned)

  const { data, error, status } = await supabase
    .from('admin_notes')
    .update(row)
    .eq('owner_email', ownerEmail)
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    logStoreError('updateAdminNote', error, status)
    if (isMissingRelationError(error, status)) return { note: null, migrationPending: true }
    return { note: null }
  }
  return { note: data ? normalize(data) : null }
}

export async function deleteAdminNote(
  ownerEmail: string,
  id: string,
): Promise<{ ok: boolean; migrationPending?: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false }
  const supabase = getSupabaseAdmin()
  const { error, status } = await supabase.from('admin_notes').delete().eq('owner_email', ownerEmail).eq('id', id)
  if (error) {
    logStoreError('deleteAdminNote', error, status)
    if (isMissingRelationError(error, status)) return { ok: false, migrationPending: true }
    return { ok: false }
  }
  return { ok: true }
}

/** Not başlığı — boşsa içeriğin ilk satırı */
export function adminNoteDisplayTitle(note: Pick<AdminNote, 'title' | 'content'>): string {
  const t = note.title?.trim()
  if (t) return t
  const line = (note.content ?? '').split('\n').find((l) => l.trim())
  return line?.trim().slice(0, 120) || 'Adsız not'
}

export function adminNoteChecklistProgress(checklist: AdminNoteChecklistItem[]): { done: number; total: number } {
  const total = checklist.length
  const done = checklist.filter((c) => c.done).length
  return { done, total }
}