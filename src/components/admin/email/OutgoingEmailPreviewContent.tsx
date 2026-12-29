'use client'

import type { ReactNode } from 'react'
import { Paperclip } from 'lucide-react'
import { Badge } from '@/components/admin/ui/Badge'
import {
  attachmentNamesFromLogRow,
  templateKeyToTurkishLabel,
  type CustomerEmailLogRow,
} from '@/lib/customer-email-log'

const TZ = 'Europe/Istanbul'

export function formatOutgoingEmailSentAt(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    timeZone: TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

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

function MetaRow({
  label,
  value,
  mono,
  wide,
}: {
  label: string
  value: ReactNode
  mono?: boolean
  wide?: boolean
}) {
  return (
    <div className={['outgoing-email-preview__meta-item', wide && 'is-wide'].filter(Boolean).join(' ')}>
      <dt>{label}</dt>
      <dd className={mono ? 'pn-mono' : undefined} style={{ fontSize: mono ? '12px' : undefined }}>
        {value}
      </dd>
    </div>
  )
}

/** Giden e-posta önizleme gövdesi — masaüstü panel veya mobil bottom sheet */
export function OutgoingEmailPreviewContent({ row }: { row: CustomerEmailLogRow }) {
  const attachmentNames = attachmentNamesFromLogRow(row)

  return (
    <div className="outgoing-email-preview" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
      <dl className="outgoing-email-preview__meta">
        <MetaRow label="Alıcı" value={row.recipient_email} mono />
        <MetaRow label="Gönderim" value={formatOutgoingEmailSentAt(row.sent_at)} mono />
        <MetaRow
          label="Durum"
          value={
            <Badge tone={row.status === 'sent' ? 'success' : 'danger'}>
              {row.status === 'sent' ? 'Gönderildi' : 'Hata'}
            </Badge>
          }
        />
        <MetaRow
          label="Şablon"
          value={`${templateKeyToTurkishLabel(row.template_key)}${row.order_number ? ` · ${row.order_number}` : ''}`}
          mono
        />
        <MetaRow label="Konu" value={row.subject} wide />
      </dl>

      <AttachmentSentBadge names={attachmentNames} showFilenames />

      {row.status === 'failed' && row.error_message && (
        <p style={{ margin: '10px 0 0', fontSize: '12px', color: 'var(--ad-danger)' }}>Hata: {row.error_message}</p>
      )}
      {row.provider_message_id && (
        <p className="pn-mono" style={{ margin: '8px 0 0', fontSize: '10px', color: 'var(--ad-fg-faint)' }}>
          Resend: {row.provider_message_id}
        </p>
      )}

      <div
        className="outgoing-email-preview__frame"
        style={{
          flex: 1,
          minHeight: '240px',
          marginTop: '14px',
          backgroundColor: 'var(--ad-surface)',
          padding: '10px',
          borderRadius: 'var(--ad-radius)',
          border: '1px solid var(--ad-line-faint)',
        }}
      >
        {row.html_body ? (
          <iframe
            title="E-posta önizleme"
            sandbox=""
            srcDoc={row.html_body}
            style={{
              width: '100%',
              height: '100%',
              minHeight: '280px',
              border: 'none',
              backgroundColor: 'var(--ad-surface-2)',
              borderRadius: 'var(--ad-radius-sm)',
            }}
          />
        ) : (
          <p style={{ fontSize: '13px', color: 'var(--ad-fg-muted)', margin: 0 }}>HTML içerik kaydedilmemiş.</p>
        )}
      </div>

      <style>{`
        .outgoing-email-preview__meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 14px;
          margin: 0;
          padding: 0 0 12px;
          border-bottom: 1px solid var(--ad-line-faint);
        }
        .outgoing-email-preview__meta-item { margin: 0; min-width: 0; }
        .outgoing-email-preview__meta-item dt {
          margin: 0 0 3px;
          font-family: var(--ad-font-ui), system-ui, sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--ad-fg-faint);
        }
        .outgoing-email-preview__meta-item dd {
          margin: 0;
          font-size: 13px;
          color: var(--ad-fg);
          word-break: break-word;
        }
        .outgoing-email-preview__meta-item.is-wide {
          grid-column: 1 / -1;
        }
      `}</style>
    </div>
  )
}