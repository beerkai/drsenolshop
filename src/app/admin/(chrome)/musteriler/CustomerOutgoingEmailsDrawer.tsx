'use client'

import { useCallback, useEffect, useState } from 'react'
import { Mail, Paperclip } from 'lucide-react'
import { Badge } from '@/components/admin/ui/Badge'
import { AdminBottomSheet } from '@/components/admin/ui/AdminBottomSheet'
import {
  OutgoingEmailPreviewContent,
  formatOutgoingEmailSentAt,
} from '@/components/admin/email/OutgoingEmailPreviewContent'
import {
  attachmentNamesFromLogRow,
  templateKeyToTurkishLabel,
  type CustomerEmailLogRow,
} from '@/lib/customer-email-log'

/** Yalnızca en az bir ek gönderildiyse görünür */
function AttachmentSentBadge({ names }: { names: string[] }) {
  if (names.length === 0) return null
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        marginTop: '6px',
      }}
    >
      <Badge tone="info">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Paperclip size={11} strokeWidth={2} aria-hidden />
          Ek gönderildi
        </span>
      </Badge>
    </span>
  )
}

interface Props {
  customerName: string
  customerEmail: string
  onClose: () => void
}

const MOBILE_MQ = '(max-width: 767px)'

export default function CustomerOutgoingEmailsDrawer({ customerName, customerEmail, onClose }: Props) {
  const [emails, setEmails] = useState<CustomerEmailLogRow[] | null>(null)
  const [migrationPending, setMigrationPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [narrow, setNarrow] = useState(false)
  const [sheetRow, setSheetRow] = useState<CustomerEmailLogRow | null>(null)

  const selected = emails?.find((e) => e.id === selectedId) ?? null

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ)
    const sync = () => {
      setNarrow(mq.matches)
      if (!mq.matches) setSheetRow(null)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sheetRow) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, sheetRow])

  const load = useCallback(() => {
    setEmails(null)
    setError(null)
    setMigrationPending(false)
    setSelectedId(null)
    setSheetRow(null)
    const q = encodeURIComponent(customerEmail)
    fetch(`/api/admin/customers/emails?email=${q}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.ok) {
          setError(data.message ?? 'Yüklenemedi')
          setEmails([])
          return
        }
        const rows = (data.emails ?? []) as CustomerEmailLogRow[]
        setEmails(rows)
        setMigrationPending(Boolean(data.migrationPending))
        if (rows.length > 0 && !window.matchMedia(MOBILE_MQ).matches) {
          setSelectedId(rows[0].id)
        }
      })
      .catch(() => {
        setError('Ağ hatası')
        setEmails([])
      })
  }, [customerEmail])

  useEffect(() => {
    load()
  }, [load])

  const openRow = (row: CustomerEmailLogRow) => {
    if (narrow) {
      setSheetRow(row)
    } else {
      setSelectedId(row.id)
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10,9,8,0.35)',
          backdropFilter: 'blur(2px)',
          zIndex: 70,
        }}
      />
      <aside
        role="dialog"
        aria-label={`${customerName} giden mailler`}
        className="customer-emails-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: narrow ? '100%' : '920px',
          backgroundColor: 'var(--ad-surface)',
          borderLeft: narrow ? 'none' : '1px solid var(--ad-line)',
          boxShadow: narrow ? 'none' : '-16px 0 48px rgba(0,0,0,0.12)',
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
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            borderBottom: '1px solid var(--ad-line-faint)',
          }}
        >
          <div>
            <p className="pn-drawer-kicker" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail size={14} strokeWidth={1.75} aria-hidden />
              Giden mailler
            </p>
            <h2 className="pn-drawer-title" style={{ marginBottom: '4px' }}>
              {customerName}
            </h2>
            <p className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', margin: 0 }}>
              {customerEmail}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Kapat" className="pn-icon-btn">
            ✕
          </button>
        </div>

        <div
          className="customer-emails-drawer-body"
          style={{ flex: 1, minHeight: 0, display: 'flex' }}
        >
          <div
            className="customer-emails-list-pane"
            style={{
              width: '100%',
              maxWidth: narrow ? 'none' : '360px',
              borderRight: narrow ? 'none' : '1px solid var(--ad-line-faint)',
              overflowY: 'auto',
              flexShrink: 0,
              flex: narrow ? 1 : undefined,
            }}
          >
            {migrationPending && (
              <p
                style={{
                  margin: 0,
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: 'var(--ad-warning)',
                  backgroundColor: 'var(--ad-surface-2)',
                  borderBottom: '1px solid var(--ad-line-faint)',
                }}
              >
                Veritabanı migration henüz uygulanmamış. SQL çalıştırıldıktan sonra yeni gönderimler burada görünür.
              </p>
            )}
            {error ? (
              <p style={{ padding: '16px', color: 'var(--ad-danger)', fontSize: '13px' }}>{error}</p>
            ) : emails === null ? (
              <p className="pn-mono" style={{ padding: '16px', fontSize: '11px', color: 'var(--ad-fg-faint)' }}>
                Yükleniyor…
              </p>
            ) : emails.length === 0 ? (
              <div className="pn-empty" style={{ padding: '24px 16px' }}>
                <p className="pn-empty-title">Henüz kayıt yok.</p>
                <p className="pn-empty-hint">
                  Bu özellik devreye girdikten sonra müşteriye giden işlem e-postaları burada listelenir. Eski gönderimler
                  geriye dönük eklenmez.
                </p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {emails.map((e) => {
                  const active = !narrow && e.id === selectedId
                  const attachmentNames = attachmentNamesFromLogRow(e)
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => openRow(e)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '14px 16px',
                          border: 'none',
                          borderBottom: '1px solid var(--ad-line-faint)',
                          cursor: 'pointer',
                          backgroundColor: active ? 'var(--ad-surface-2)' : 'transparent',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                          <span className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-faint)' }}>
                            {formatOutgoingEmailSentAt(e.sent_at)}
                          </span>
                          <Badge tone={e.status === 'sent' ? 'success' : 'danger'}>
                            {e.status === 'sent' ? 'Gönderildi' : 'Hata'}
                          </Badge>
                        </div>
                        <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 500, color: 'var(--ad-fg)' }}>
                          {e.subject}
                        </p>
                        <p className="pn-mono" style={{ margin: 0, fontSize: '10px', color: 'var(--ad-fg-muted)' }}>
                          {templateKeyToTurkishLabel(e.template_key)}
                          {e.order_number ? ` · ${e.order_number}` : ''}
                        </p>
                        <AttachmentSentBadge names={attachmentNames} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {!narrow && (
            <div
              className="customer-emails-preview-pane"
              style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              {!selected ? (
                <p style={{ padding: '24px', fontSize: '13px', color: 'var(--ad-fg-muted)' }}>
                  Önizlemek için listeden bir e-posta seçin.
                </p>
              ) : (
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '12px 16px' }}>
                  <OutgoingEmailPreviewContent row={selected} />
                </div>
              )}
            </div>
          )}
        </div>

        <style>{`
          .customer-emails-drawer.customer-emails-drawer {
            max-width: 100%;
            padding-top: env(safe-area-inset-top, 0px);
          }
        `}</style>
      </aside>

      {narrow && sheetRow ? (
        <AdminBottomSheet
          title={sheetRow.subject}
          onClose={() => setSheetRow(null)}
          maxHeight="min(92vh, 820px)"
          className="outgoing-email-preview-sheet"
        >
          <OutgoingEmailPreviewContent row={sheetRow} />
        </AdminBottomSheet>
      ) : null}
    </>
  )
}