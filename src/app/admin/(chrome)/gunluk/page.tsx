import { requireAdmin } from '@/lib/admin-auth'
import { getDashboardStatsV2 } from '@/lib/admin-data'
import { getDailyLog, listRecentDailyLogs } from '@/lib/daily-log'
import { formatPrice } from '@/types'
import JournalEditor from './JournalEditor'

function todayHuman() {
  return new Date().toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function dateHuman(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export default async function GunlukPage() {
  const ctx = await requireAdmin()

  const [stats, todayLog, recent] = await Promise.all([
    getDashboardStatsV2(),
    getDailyLog(ctx.admin.email),
    listRecentDailyLogs(ctx.admin.email, 10),
  ])

  const todayKey = new Date().toISOString().slice(0, 10)

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Günlük</p>
        <h1 className="pn-display pn-page-title">Bugün</h1>
        <p className="pn-page-lead">
          {todayHuman()}. Patronun serbest notları + özelleştirilebilir mini metrikler. Her admin için günde bir kayıt.
        </p>
      </header>

      <div className="gunluk-layout">

        {/* Sol — Editor */}
        <JournalEditor
          initialNotes={todayLog?.notes ?? ''}
          initialMetrics={todayLog?.metrics ?? {}}
          lastSavedAt={todayLog?.updated_at ?? todayLog?.created_at ?? null}
        />

        {/* Sağ — Bugünün özeti + geçmiş */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="pn-card">
            <p className="pn-eyebrow-muted" style={{ marginBottom: '18px' }}>Bugün · Sistemden</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <StatBlock label="Sipariş" value={String(stats.today.orders)} />
              <StatBlock label="Ciro" value={formatPrice(stats.today.revenue)} />
              <StatBlock
                label="Bekleyen"
                value={String(stats.pending)}
                accent={stats.pending > 0 ? 'warning' : undefined}
              />
              <hr className="pn-divider" />
              <StatBlock
                label="Düşük Stok"
                value={`${stats.lowStock} varyant`}
                accent={stats.lowStock > 0 ? 'danger' : undefined}
                small
              />
            </div>
          </div>

          {recent.filter((l) => l.log_date !== todayKey).length > 0 && (
            <div className="pn-card">
              <p className="pn-eyebrow-muted" style={{ marginBottom: '14px' }}>Son Günler</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {recent
                  .filter((l) => l.log_date !== todayKey)
                  .slice(0, 8)
                  .map((l) => {
                    const metricCount = Object.keys(l.metrics ?? {}).length
                    const hasNotes = (l.notes ?? '').trim().length > 0
                    return (
                      <div
                        key={l.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 0',
                          borderBottom: '1px solid var(--ad-line-faint)',
                        }}
                      >
                        <span
                          className="pn-mono"
                          style={{
                            fontSize: '11px',
                            color: 'var(--ad-fg-muted)',
                            minWidth: '92px',
                          }}
                        >
                          {dateHuman(l.log_date)}
                        </span>
                        <span style={{ flex: 1, minWidth: 0, color: 'var(--ad-fg)', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {hasNotes
                            ? (l.notes ?? '').slice(0, 60) + ((l.notes ?? '').length > 60 ? '…' : '')
                            : <span style={{ color: 'var(--ad-fg-faint)', fontStyle: 'italic' }}>not yok</span>}
                        </span>
                        {metricCount > 0 && (
                          <span
                            className="pn-mono"
                            style={{
                              fontSize: '11px',
                              color: 'var(--ad-fg-muted)',
                              backgroundColor: 'var(--ad-surface-2)',
                              padding: '2px 6px',
                              borderRadius: 'var(--ad-radius-sm)',
                            }}
                          >
                            {metricCount}
                          </span>
                        )}
                      </div>
                    )
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatBlock({
  label,
  value,
  accent,
  small,
}: {
  label: string
  value: string
  accent?: 'warning' | 'danger'
  small?: boolean
}) {
  const color = accent === 'warning'
    ? 'var(--ad-warning)'
    : accent === 'danger'
      ? 'var(--ad-danger)'
      : 'var(--ad-fg)'
  return (
    <div>
      <p className="pn-eyebrow-muted" style={{ margin: '0 0 6px' }}>
        {label}
      </p>
      <p className="pn-mono" style={{ fontSize: small ? '20px' : '28px', fontWeight: 500, lineHeight: 1, margin: 0, color }}>
        {value}
      </p>
    </div>
  )
}
