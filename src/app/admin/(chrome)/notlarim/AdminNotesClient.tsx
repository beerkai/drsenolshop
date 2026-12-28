'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import type { AdminNote, AdminNoteChecklistItem, AdminNotesFilter } from '@/lib/admin-notes'
import {
  adminNoteChecklistProgress,
  adminNoteDisplayTitle,
} from '@/lib/admin-notes'
import {
  datetimeLocalTrToIso,
  formatRemindAtTr,
  isoToDatetimeLocalTr,
  isReminderDue,
  presetRemindIstanbulClock,
  presetRemindPlusHours,
} from '@/lib/admin-notes-datetime'

interface Props {
  initialNotes: AdminNote[]
  migrationPending: boolean
  initialNoteId?: string | null
}

const FILTERS: { id: AdminNotesFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'reminders', label: 'Hatırlatıcılar' },
  { id: 'pinned', label: 'Sabitli' },
]

function previewContent(content: string | null, max = 140): string {
  const t = (content ?? '').trim().replace(/\s+/g, ' ')
  if (!t) return ''
  return t.length > max ? `${t.slice(0, max)}…` : t
}

export default function AdminNotesClient({ initialNotes, migrationPending, initialNoteId }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [notes, setNotes] = useState(initialNotes)
  const [filter, setFilter] = useState<AdminNotesFilter>('all')
  const [openId, setOpenId] = useState<string | null>(initialNoteId ?? null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setNotes(initialNotes)
  }, [initialNotes])

  const openFromQuery = searchParams.get('note')
  useEffect(() => {
    if (openFromQuery) setOpenId(openFromQuery)
  }, [openFromQuery])

  const filtered = useMemo(() => {
    if (filter === 'all') return notes
    if (filter === 'pinned') return notes.filter((n) => n.is_pinned)
    return notes.filter((n) => n.remind_at != null && n.reminder_done_at == null)
  }, [notes, filter])

  const openNote = useMemo(() => notes.find((n) => n.id === openId) ?? null, [notes, openId])

  const openNoteDetail = useCallback(
    (id: string) => {
      setOpenId(id)
      const params = new URLSearchParams(searchParams.toString())
      params.set('note', id)
      router.replace(`/admin/notlarim?${params.toString()}`, { scroll: false })
    },
    [router, searchParams],
  )

  const closeNoteDetail = useCallback(() => {
    setOpenId(null)
    const params = new URLSearchParams(searchParams.toString())
    params.delete('note')
    const q = params.toString()
    router.replace(q ? `/admin/notlarim?${q}` : '/admin/notlarim', { scroll: false })
  }, [router, searchParams])

  async function refreshNotes() {
    const res = await fetch(`/api/admin/admin-notes?filter=${filter}`)
    const data = await res.json()
    if (res.ok && data.ok && Array.isArray(data.notes)) setNotes(data.notes)
    router.refresh()
  }

  async function createNote() {
    if (busy || migrationPending) return
    setBusy(true)
    try {
      const res = await fetch('/api/admin/admin-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: '' }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Not oluşturulamadı.')
        return
      }
      setNotes((prev) => [data.note, ...prev])
      openNoteDetail(data.note.id)
      toast.success('Yeni not')
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setBusy(false)
    }
  }

  async function patchNote(id: string, body: Record<string, unknown>) {
    const res = await fetch(`/api/admin/admin-notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok || !data.ok) {
      toast.error(data.message ?? 'Kaydedilemedi.')
      return null
    }
    setNotes((prev) => prev.map((n) => (n.id === id ? data.note : n)))
    return data.note as AdminNote
  }

  async function toggleChecklistItem(note: AdminNote, itemId: string) {
    const checklist = note.checklist.map((c) =>
      c.id === itemId ? { ...c, done: !c.done } : c,
    )
    await patchNote(note.id, { checklist })
  }

  async function completeReminder(id: string) {
    await patchNote(id, { reminder_action: 'complete' })
    toast.success('Hatırlatıcı tamamlandı.')
    void refreshNotes()
  }

  return (
    <div className="pn-notes-page">
      <style>{`
        .pn-notes-page { position: relative; padding-bottom: max(24px, env(safe-area-inset-bottom, 0px)); }
        .pn-notes-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
        .pn-notes-filters button {
          font-size: 12px;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid var(--ad-line);
          background: var(--ad-surface);
          color: var(--ad-fg-muted);
          cursor: pointer;
        }
        .pn-notes-filters button.is-on {
          border-color: var(--ad-forest);
          color: var(--ad-forest);
          background: color-mix(in srgb, var(--ad-forest) 8%, transparent);
          font-weight: 600;
        }
        .pn-notes-grid { display: flex; flex-direction: column; gap: 10px; }
        .pn-note-card {
          text-align: left;
          width: 100%;
          border: 1px solid var(--ad-line-faint);
          border-radius: var(--ad-radius-md);
          background: var(--ad-surface);
          padding: 14px 16px;
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .pn-note-card:hover { border-color: var(--ad-line); }
        .pn-note-card.is-pinned { border-color: color-mix(in srgb, var(--ad-forest) 25%, var(--ad-line-faint)); }
        .pn-note-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 6px; }
        .pn-note-card-title { font-size: 15px; font-weight: 500; color: var(--ad-fg); margin: 0; line-height: 1.35; }
        .pn-note-card-preview { font-size: 13px; color: var(--ad-fg-muted); margin: 0; line-height: 1.5; }
        .pn-note-badge {
          font-size: 10px;
          font-family: var(--font-mono, monospace);
          padding: 3px 8px;
          border-radius: 999px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .pn-note-badge.is-due {
          background: color-mix(in srgb, var(--ad-warning) 18%, transparent);
          color: var(--ad-warning);
          border: 1px solid color-mix(in srgb, var(--ad-warning) 35%, transparent);
        }
        .pn-note-badge.is-future {
          background: var(--ad-surface-2);
          color: var(--ad-fg-muted);
        }
        .pn-notes-fab {
          position: fixed;
          right: max(16px, env(safe-area-inset-right, 0px));
          bottom: calc(72px + env(safe-area-inset-bottom, 0px));
          z-index: 40;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        }
        @media (min-width: 900px) {
          .pn-notes-fab { bottom: max(24px, env(safe-area-inset-bottom, 0px)); right: max(28px, calc((100vw - 1200px) / 2 + 28px)); }
        }
        .pn-notes-setup {
          border: 1px dashed var(--ad-line);
          border-radius: var(--ad-radius-md);
          padding: 20px;
          color: var(--ad-fg-muted);
          font-size: 13px;
          line-height: 1.6;
        }
        .pn-note-checkline {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 12px;
          color: var(--ad-fg-muted);
          margin-top: 8px;
        }
        .pn-note-checkline input { margin-top: 2px; accent-color: var(--ad-forest); }
        .pn-note-checkline.is-done span { text-decoration: line-through; opacity: 0.65; }
      `}</style>

      {migrationPending && (
        <div className="pn-notes-setup" style={{ marginBottom: '20px' }}>
          <strong style={{ color: 'var(--ad-warning)' }}>Kurulum bekleniyor.</strong>
          {' '}
          Notlarım için veritabanı tablosu henüz oluşturulmamış. Supabase SQL Editor&apos;de
          {' '}
          <code className="pn-mono" style={{ fontSize: '11px' }}>0044_admin_notes.sql</code>
          {' '}
          migration dosyasını çalıştırın; ardından sayfayı yenileyin.
        </div>
      )}

      <div className="pn-notes-filters" role="tablist" aria-label="Not filtreleri">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={filter === f.id ? 'is-on' : ''}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }} className="pn-notes-top-cta">
        <button
          type="button"
          className="pn-btn pn-btn-primary"
          onClick={() => void createNote()}
          disabled={busy || migrationPending}
        >
          + Yeni not
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="pn-empty">
          <p className="pn-empty-hint">
            {filter === 'all' ? 'Henüz not yok. İlk notunu ekleyebilirsin.' : 'Bu filtrede not yok.'}
          </p>
        </div>
      ) : (
        <div className="pn-notes-grid">
          {filtered.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onOpen={() => openNoteDetail(note.id)}
              onToggleChecklist={(itemId) => void toggleChecklistItem(note, itemId)}
              onCompleteReminder={() => void completeReminder(note.id)}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        className="pn-btn pn-btn-primary pn-notes-fab pn-notes-fab-mobile"
        aria-label="Yeni not"
        onClick={() => void createNote()}
        disabled={busy || migrationPending}
        style={{ display: 'none' }}
      >
        + Not
      </button>
      <style>{`
        @media (max-width: 720px) {
          .pn-notes-top-cta { display: none !important; }
          .pn-notes-fab-mobile { display: inline-flex !important; min-height: 48px; padding: 12px 18px; }
        }
      `}</style>

      {openNote && (
        <NoteEditorSheet
          note={openNote}
          onClose={closeNoteDetail}
          onSave={async (payload) => {
            const updated = await patchNote(openNote.id, payload)
            if (updated) toast.success('Kaydedildi.')
            return updated
          }}
          onDelete={async () => {
            if (!confirm('Bu notu silmek istediğine emin misin?')) return
            const res = await fetch(`/api/admin/admin-notes/${openNote.id}`, { method: 'DELETE' })
            const data = await res.json()
            if (!res.ok || !data.ok) {
              toast.error(data.message ?? 'Silinemedi.')
              return
            }
            setNotes((prev) => prev.filter((n) => n.id !== openNote.id))
            closeNoteDetail()
            toast.success('Not silindi.')
            router.refresh()
          }}
          onReminderAction={async (action) => {
            await patchNote(openNote.id, { reminder_action: action })
            toast.success('Hatırlatıcı güncellendi.')
            void refreshNotes()
          }}
        />
      )}
    </div>
  )
}

function NoteCard({
  note,
  onOpen,
  onToggleChecklist,
  onCompleteReminder,
}: {
  note: AdminNote
  onOpen: () => void
  onToggleChecklist: (itemId: string) => void
  onCompleteReminder: () => void
}) {
  const title = adminNoteDisplayTitle(note)
  const preview = previewContent(note.content)
  const { done, total } = adminNoteChecklistProgress(note.checklist)
  const due = note.remind_at && isReminderDue(note.remind_at, note.reminder_done_at)

  return (
    <article
      className={['pn-note-card', note.is_pinned && 'is-pinned'].filter(Boolean).join(' ')}
    >
      <button type="button" onClick={onOpen} style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%' }}>
        <div className="pn-note-card-head">
          <h2 className="pn-note-card-title">
            {note.is_pinned && (
              <span aria-hidden style={{ marginRight: '6px', opacity: 0.7 }}>📌</span>
            )}
            {title}
          </h2>
          {note.remind_at && !note.reminder_done_at && (
            <span className={['pn-note-badge', due ? 'is-due' : 'is-future'].join(' ')}>
              {due ? 'Zamanı geldi' : formatRemindAtTr(note.remind_at)}
            </span>
          )}
        </div>
        {preview && <p className="pn-note-card-preview">{preview}</p>}
        {total > 0 && (
          <p className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', margin: '8px 0 0' }}>
            {done}/{total} tamamlandı
          </p>
        )}
      </button>
      {note.checklist.slice(0, 3).map((item) => (
        <label
          key={item.id}
          className={['pn-note-checkline', item.done && 'is-done'].filter(Boolean).join(' ')}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={item.done}
            onChange={() => onToggleChecklist(item.id)}
            aria-label={item.text}
          />
          <span>{item.text}</span>
        </label>
      ))}
      {due && (
        <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="pn-btn pn-btn-ghost pn-btn-sm" onClick={onOpen}>
            Aç
          </button>
          <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={onCompleteReminder}>
            ✓ Tamamlandı
          </button>
        </div>
      )}
    </article>
  )
}

function NoteEditorSheet({
  note,
  onClose,
  onSave,
  onDelete,
  onReminderAction,
}: {
  note: AdminNote
  onClose: () => void
  onSave: (body: Record<string, unknown>) => Promise<AdminNote | null>
  onDelete: () => Promise<void>
  onReminderAction: (action: 'complete' | 'snooze_1h' | 'snooze_tomorrow') => Promise<void>
}) {
  const [title, setTitle] = useState(note.title ?? '')
  const [content, setContent] = useState(note.content ?? '')
  const [checklist, setChecklist] = useState<AdminNoteChecklistItem[]>(note.checklist)
  const [remindLocal, setRemindLocal] = useState(isoToDatetimeLocalTr(note.remind_at))
  const [pinned, setPinned] = useState(note.is_pinned)
  const [saving, setSaving] = useState(false)
  const newItemRef = useRef<HTMLInputElement>(null)
  const [newItemText, setNewItemText] = useState('')

  useEffect(() => {
    setTitle(note.title ?? '')
    setContent(note.content ?? '')
    setChecklist(note.checklist)
    setRemindLocal(isoToDatetimeLocalTr(note.remind_at))
    setPinned(note.is_pinned)
  }, [note])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function saveAll() {
    setSaving(true)
    try {
      await onSave({
        title: title.trim() || null,
        content,
        checklist,
        remind_at_local: remindLocal || null,
        is_pinned: pinned,
      })
    } finally {
      setSaving(false)
    }
  }

  function addChecklistItem(text: string) {
    const t = text.trim()
    if (!t) return
    setChecklist((prev) => [...prev, { id: crypto.randomUUID(), text: t, done: false }])
    setNewItemText('')
    newItemRef.current?.focus()
  }

  return (
    <>
      <button
        type="button"
        aria-label="Kapat"
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10,9,8,0.35)',
          backdropFilter: 'blur(2px)',
          zIndex: 70,
          border: 'none',
          cursor: 'pointer',
        }}
      />
      <aside
        role="dialog"
        aria-label="Not düzenle"
        className="pn-notes-editor"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '520px',
          backgroundColor: 'var(--ad-surface)',
          borderLeft: '1px solid var(--ad-line)',
          boxShadow: '-12px 0 40px rgba(0,0,0,0.12)',
          zIndex: 75,
          display: 'flex',
          flexDirection: 'column',
          animation: 'pn-fadeup 0.22s cubic-bezier(0.16,1,0.3,1) both',
        }}
      >
        <div
          className="pn-drawer-head"
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            borderBottom: '1px solid var(--ad-line-faint)',
          }}
        >
          <button type="button" onClick={onClose} className="pn-icon-btn" aria-label="Kapat">
            ✕
          </button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <p className="pn-eyebrow" style={{ marginBottom: '2px' }}>Notlarım</p>
            <h2 className="pn-drawer-title" style={{ margin: 0, fontSize: '17px' }}>
              Düzenle
            </h2>
          </div>
          <button
            type="button"
            className="pn-btn pn-btn-primary pn-btn-sm"
            disabled={saving}
            onClick={() => void saveAll()}
          >
            {saving ? '…' : 'Kaydet'}
          </button>
        </div>

        <div className="pn-drawer-body" style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
          <label className="pn-label" htmlFor="note-title">Başlık (opsiyonel)</label>
          <input
            id="note-title"
            className="pn-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Kısa başlık"
            maxLength={200}
            style={{ marginBottom: '14px' }}
          />

          <label className="pn-label" htmlFor="note-content">Not</label>
          <textarea
            id="note-content"
            className="pn-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="Serbest metin…"
            maxLength={20000}
            style={{ minHeight: '120px', marginBottom: '18px' }}
          />

          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span className="pn-label" style={{ margin: 0 }}>Checklist</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {checklist.map((item, idx) => (
                <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      setChecklist((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, done: !c.done } : c)),
                      )}
                    style={{ accentColor: 'var(--ad-forest)' }}
                  />
                  <input
                    className="pn-input"
                    value={item.text}
                    onChange={(e) =>
                      setChecklist((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, text: e.target.value } : c)),
                      )}
                    style={{ flex: 1, fontSize: '13px', padding: '6px 10px' }}
                  />
                  <button
                    type="button"
                    className="pn-icon-btn"
                    aria-label="Maddeyi sil"
                    onClick={() => setChecklist((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                addChecklistItem(newItemText)
              }}
              style={{ display: 'flex', gap: '8px' }}
            >
              <input
                ref={newItemRef}
                className="pn-input"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Madde ekle…"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addChecklistItem(newItemText)
                  }
                }}
                style={{ flex: 1, fontSize: '13px' }}
              />
              <button type="submit" className="pn-btn pn-btn-secondary pn-btn-sm">
                + Madde
              </button>
            </form>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <span className="pn-label">Hatırlatıcı</span>
            <input
              type="datetime-local"
              className="pn-input"
              value={remindLocal}
              onChange={(e) => setRemindLocal(e.target.value)}
              style={{ marginTop: '6px', marginBottom: '8px', width: '100%' }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {[
                { label: '1 saat sonra', run: () => setRemindLocal(isoToDatetimeLocalTr(presetRemindPlusHours(1))) },
                { label: 'Bugün 18:00', run: () => setRemindLocal(isoToDatetimeLocalTr(presetRemindIstanbulClock(0, 18))) },
                { label: 'Yarın 09:00', run: () => setRemindLocal(isoToDatetimeLocalTr(presetRemindIstanbulClock(1, 9))) },
                { label: 'Temizle', run: () => setRemindLocal('') },
              ].map((p) => (
                <button key={p.label} type="button" className="pn-btn pn-btn-ghost pn-btn-sm" onClick={p.run}>
                  {p.label}
                </button>
              ))}
            </div>
            {note.remind_at && !note.reminder_done_at && (
              <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <button type="button" className="pn-btn pn-btn-secondary pn-btn-sm" onClick={() => void onReminderAction('complete')}>
                  Tamamlandı
                </button>
                <button type="button" className="pn-btn pn-btn-ghost pn-btn-sm" onClick={() => void onReminderAction('snooze_1h')}>
                  Ertele +1 saat
                </button>
                <button type="button" className="pn-btn pn-btn-ghost pn-btn-sm" onClick={() => void onReminderAction('snooze_tomorrow')}>
                  Ertele yarın 09:00
                </button>
              </div>
            )}
            {remindLocal && (
              <p className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)', marginTop: '8px' }}>
                Kayıt: {formatRemindAtTr(datetimeLocalTrToIso(remindLocal) ?? '')}
              </p>
            )}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            Sabitle
          </label>
        </div>

        <div className="pn-drawer-foot" style={{ flexShrink: 0, borderTop: '1px solid var(--ad-line-faint)', padding: '12px 18px' }}>
          <button type="button" className="pn-btn pn-btn-danger" onClick={() => void onDelete()}>
            Notu sil
          </button>
        </div>
      </aside>
      <style>{`
        @media (max-width: 640px) {
          .pn-notes-editor { max-width: 100% !important; border-left: none !important; }
        }
      `}</style>
    </>
  )
}