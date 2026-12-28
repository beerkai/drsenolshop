import Link from 'next/link'
import {
  adminNoteChecklistProgress,
  adminNoteDisplayTitle,
  type AdminNote,
} from '@/lib/admin-notes'
import { formatRemindAtTr } from '@/lib/admin-notes-datetime'
import { AdminReminderQuickComplete } from './AdminReminderQuickComplete'

interface Props {
  reminders: AdminNote[]
}

export function AdminNotesRemindersBanner({ reminders }: Props) {
  if (reminders.length === 0) return null

  return (
    <section
      className="pn-notes-reminder-banner"
      style={{
        marginBottom: '20px',
        border: '1px solid color-mix(in srgb, var(--ad-warning) 38%, var(--ad-line-faint))',
        borderRadius: 'var(--ad-radius-md)',
        background: 'color-mix(in srgb, var(--ad-warning) 10%, var(--ad-surface))',
        padding: '14px 16px',
      }}
    >
      <p
        className="pn-eyebrow"
        style={{ marginBottom: '10px', color: 'var(--ad-warning)' }}
      >
        Hatırlatıcı
      </p>
      <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 12px', color: 'var(--ad-fg)' }}>
        Zamanı gelen {reminders.length} hatırlatıcın var
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {reminders.map((note) => {
          const { done, total } = adminNoteChecklistProgress(note.checklist)
          const href = `/admin/notlarim?note=${encodeURIComponent(note.id)}`
          return (
            <li
              key={note.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                padding: '8px 0',
                borderTop: '1px solid color-mix(in srgb, var(--ad-warning) 15%, transparent)',
              }}
            >
              <Link
                href={href}
                style={{
                  flex: '1 1 200px',
                  minWidth: 0,
                  color: 'var(--ad-fg)',
                  textDecoration: 'none',
                }}
              >
                <span style={{ fontWeight: 500, fontSize: '14px' }}>{adminNoteDisplayTitle(note)}</span>
                <span className="pn-mono" style={{ display: 'block', fontSize: '11px', color: 'var(--ad-fg-muted)', marginTop: '2px' }}>
                  {note.remind_at ? formatRemindAtTr(note.remind_at) : ''}
                  {total > 0 ? ` · ${done}/${total} checklist` : ''}
                </span>
              </Link>
              <AdminReminderQuickComplete noteId={note.id} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}