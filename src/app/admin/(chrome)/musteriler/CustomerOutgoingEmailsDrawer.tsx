'use client'

import { useCallback, useEffect, useState } from 'react'
import { Mail, Paperclip } from 'lucide-react'
import { Badge } from '@/components/admin/ui/Badge'
import {
  attachmentNamesFromLogRow,
  templateKeyToTurkishLabel,
  type CustomerEmailLogRow,
} from '@/lib/customer-email-log'

const TZ = 'Europe/Istanbul'

function formatSentAt(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    timeZone: TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Yalnızca en az bir ek gönderildiyse görünür */
function AttachmentSentBadge({
  names,
  showFilenames = false,
}: {
  names: string[]
  showFilenames?: boolean
}) {
  if (names.length === 0) return null
  const filenameLine = showFilenames ? names.join(', ') : null
  const title = filenameLine ? `Ek: ${filenameLine}` : 'E-posta eki gönderildi'
  return (
    <span
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        marginTop: showFilenames ? '8px' : '6px',
      }}
    >
      <Badge tone="info">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Paperclip size={11} strokeWidth={2} aria-hidden />
          Ek gönderildi
        </span>
      </Badge>
      {showFilenames && filenameLine && (
        <span className="pn-mono" style={{ fontSize: '10px', color: 'var(--ad-fg-muted)' }}>
          · {filenameLine}
        </span>
      )}
    </span>
  )
}

interface Props {
  customerName: string
  customerEmail: string
  onClose: () => void
}

function ButtonBack({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="pn-btn pn-btn-ghost pn-btn-sm"
      style={{
        margin: '10px 12px 0',
        alignSelf: 'flex-start',
        letterSpacing: '0.12em',
      }}
    >
      ← Listeye dön
    </button>
  )
}

export default function CustomerOutgoingEmailsDrawer({ customerName, customerEmail, onClose }: Props) {
  const [emails, setEmails] = useState<CustomerEmailLogRow[] | null>(null)
  const [migrationPending, setMigrationPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [narrow, setNarrow] = useState(false)
  const [mobilePreview, setMobilePreview] = useState(false)

  const selected = emails?.find((e) => e.id === selectedId) ?? null

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    const sync = () => {
      setNarrow(mq.matches)
      if (!mq.matches) setMobilePreview(false)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const load = useCallback(() => {
    setEmails(null)
    setError(null)
    setMigrationPending(false)
    setSelectedId(null)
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
        setMobilePreview(false)
        if (rows.length > 0 && !window.matchMedia('(max-width: 720px)').matches) {
          setSelectedId(rows[0].id)
        } else {
          setSelectedId(null)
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
          maxWidth: '920px',
          backgroundColor: 'var(--ad-surface)',
          borderLeft: '1px solid var(--ad-line)',
          boxShadow: '-16px 0 48px rgba(0,0,0,0.12)',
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

        <div className="customer-emails-drawer-body" style={{ flex: 1, minHeight: 0, display: 'flex' }}>
          <div
            className={[
              'customer-emails-list-pane',
              narrow && mobilePreview && 'is-hidden-mobile',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              width: '100%',
              maxWidth: '360px',
              borderRight: '1px solid var(--ad-line-faint)',
              overflowY: 'auto',
              flexShrink: 0,
            }}
          >
            {migrationPending && (
              <p
                style={{
                  margin: 0,
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: 'var(--ad-warning-fg, var(--ad-fg-muted))',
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
                  const active = e.id === selectedId
                  const attachmentNames = attachmentNamesFromLogRow(e)
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(e.id)
                          if (narrow) setMobilePreview(true)
                        }}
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
                            {formatSentAt(e.sent_at)}
                          </span>
                          <Badge tone={e.status === 'sent' ? 'success' : 'danger'} bracketed>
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

          <div
            className={[
              'customer-emails-preview-pane',
              narrow && !mobilePreview && 'is-hidden-mobile',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}
          >
            {narrow && mobilePreview ? (
              <ButtonBack onBack={() => setMobilePreview(false)} />
            ) : null}
            {!selected ? (
              <p style={{ padding: '24px', fontSize: '13px', color: 'var(--ad-fg-muted)' }}>Önizlemek için listeden bir e-posta seçin.</p>
            ) : (
              <>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ad-line-faint)', flexShrink: 0 }}>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: 500, color: 'var(--ad-fg)' }}>{selected.subject}</p>
                  <AttachmentSentBadge
                    names={attachmentNamesFromLogRow(selected)}
                    showFilenames
                  />
                  {selected.status === 'failed' && selected.error_message && (
                    <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--ad-danger)' }}>
                      Hata: {selected.error_message}
                    </p>
                  )}
                  {selected.provider_message_id && (
                    <p className="pn-mono" style={{ margin: '6px 0 0', fontSize: '10px', color: 'var(--ad-fg-faint)' }}>
                      Resend: {selected.provider_message_id}
                    </p>
                  )}
                </div>
                <div style={{ flex: 1, minHeight: 0, backgroundColor: 'var(--ad-surface-2)', padding: '12px' }}>
                  {selected.html_body ? (
                    <iframe
                      title="E-posta önizleme"
                      sandbox=""
                      srcDoc={selected.html_body}
                      style={{
                        width: '100%',
                        height: '100%',
                        minHeight: '280px',
                        border: '1px solid var(--ad-line-faint)',
                        backgroundColor: '#fff',
                        borderRadius: '4px',
                      }}
                    />
                  ) : (
                    <p style={{ fontSize: '13px', color: 'var(--ad-fg-muted)' }}>HTML içerik kaydedilmemiş.</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <style>{`
          .customer-emails-drawer.customer-emails-drawer {
            max-width: 100%;
            padding-top: env(safe-area-inset-top, 0px);
          }
          @media (max-width: 720px) {
            .customer-emails-drawer-body { flex-direction: column !important; }
            .customer-emails-list-pane,
            .customer-emails-preview-pane {
              max-width: none !important;
              border-right: none !important;
              flex: 1;
              min-height: 0;
            }
            .customer-emails-list-pane.is-hidden-mobile,
            .customer-emails-preview-pane.is-hidden-mobile {
              display: none !important;
            }
          }
        `}</style>
      </aside>
    </>
  )
}