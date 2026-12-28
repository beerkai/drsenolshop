import { requireAdmin } from '@/lib/admin-auth'
import { listAdminNotes, type AdminNotesFilter } from '@/lib/admin-notes'
import AdminNotesClient from './AdminNotesClient'

function parseFilter(raw: string | undefined): AdminNotesFilter {
  if (raw === 'reminders' || raw === 'pinned') return raw
  return 'all'
}

export default async function NotlarimPage({
  searchParams,
}: {
  searchParams: Promise<{ note?: string; filter?: string }>
}) {
  const ctx = await requireAdmin()
  const sp = await searchParams
  const filter = parseFilter(sp.filter)
  const result = await listAdminNotes(ctx.admin.email, filter)

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Notlarım</p>
        <h1 className="pn-display pn-page-title">Notlar & hatırlatıcılar</h1>
        <p className="pn-page-lead">
          Hızlı not al, checklist oluştur, zamanı gelince panoda seni karşılasın.
        </p>
      </header>
      <AdminNotesClient
        initialNotes={result.notes}
        migrationPending={Boolean(result.migrationPending)}
        initialNoteId={sp.note ?? null}
      />
    </div>
  )
}