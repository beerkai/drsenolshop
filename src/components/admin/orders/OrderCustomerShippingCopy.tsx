'use client'

import { useCallback, useState } from 'react'
import { copyTextToClipboard } from '@/lib/copy-to-clipboard'
import type { OrderShippingCopyFields } from '@/lib/order-shipping-copy'

type Props = {
  fields: OrderShippingCopyFields
}

const COPY_FEEDBACK_MS = 1800

type RowDef = { id: string; label: string; value: string }

function IconCopy({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function IconCheck({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function CopyRow({
  rowId,
  label,
  value,
  copiedId,
  onCopy,
}: {
  rowId: string
  label: string
  value: string
  copiedId: string | null
  onCopy: (id: string, text: string) => void
}) {
  const copied = copiedId === rowId

  return (
    <div className="order-copy-row">
      <span className="order-copy-row__label pn-mono">{label}</span>
      <span className="order-copy-row__value">{value}</span>
      <button
        type="button"
        className={`order-copy-row__btn${copied ? ' order-copy-row__btn--ok' : ''}`}
        onClick={() => onCopy(rowId, value)}
        aria-label={`${label} kopyala`}
      >
        {copied ? (
          <>
            <IconCheck size={13} />
            <span className="order-copy-row__btn-text">Kopyalandı</span>
          </>
        ) : (
          <>
            <IconCopy size={13} />
            <span className="order-copy-row__btn-text">Kopyala</span>
          </>
        )}
      </button>
      <style>{`
        .order-copy-row {
          display: grid;
          grid-template-columns: minmax(72px, 88px) 1fr auto;
          gap: 10px 12px;
          align-items: start;
          padding: 10px 0;
          border-bottom: 1px solid var(--ad-line-faint);
        }
        .order-copy-row:last-child { border-bottom: none; padding-bottom: 0; }
        .order-copy-row:first-child { padding-top: 0; }
        .order-copy-row__label {
          font-size: 9.5px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--ad-fg-faint);
          padding-top: 3px;
        }
        .order-copy-row__value {
          color: var(--ad-fg);
          font-size: 14px;
          line-height: 1.45;
          word-break: break-word;
        }
        .order-copy-row__btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          flex-shrink: 0;
          padding: 6px 10px;
          border: 1px solid var(--ad-line);
          background: var(--ad-surface-2);
          color: var(--ad-fg-muted);
          font-family: var(--font-jetbrains), monospace;
          font-size: 9px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s, background 0.15s;
        }
        .order-copy-row__btn:hover:not(.order-copy-row__btn--ok) {
          border-color: var(--ad-gold-deep);
          color: var(--ad-gold-deep);
        }
        .order-copy-row__btn--ok {
          border-color: var(--ad-gold-deep);
          color: var(--ad-gold-deep);
          background: color-mix(in srgb, var(--ad-gold-deep) 8%, transparent);
        }
        .order-copy-row__btn-text { white-space: nowrap; }
        @media (max-width: 520px) {
          .order-copy-row {
            grid-template-columns: 1fr;
            gap: 8px;
          }
          .order-copy-row__label { padding-top: 0; }
          .order-copy-row__value { word-break: break-word; overflow-wrap: anywhere; }
          .order-copy-row__btn {
            width: 100%;
            justify-content: center;
            margin-top: 2px;
          }
        }
      `}</style>
    </div>
  )
}

export default function OrderCustomerShippingCopy({ fields }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const onCopy = useCallback(async (id: string, text: string) => {
    const ok = await copyTextToClipboard(text)
    if (!ok) return
    setCopiedId(id)
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), COPY_FEEDBACK_MS)
  }, [])

  const rows: RowDef[] = []
  if (fields.name) rows.push({ id: 'name', label: 'İsim', value: fields.name })
  if (fields.phone) rows.push({ id: 'phone', label: 'Telefon', value: fields.phone })
  if (fields.email) rows.push({ id: 'email', label: 'E-posta', value: fields.email })
  if (fields.address) rows.push({ id: 'address', label: 'Adres', value: fields.address })
  if (fields.district) rows.push({ id: 'district', label: 'İlçe', value: fields.district })
  if (fields.city) rows.push({ id: 'city', label: 'İl', value: fields.city })

  if (rows.length === 0) return null

  return (
    <div className="pn-card">
      <p className="pn-eyebrow-muted" style={{ marginBottom: '14px' }}>
        Müşteri &amp; Teslimat
      </p>
      <div>
        {rows.map((row) => (
          <CopyRow
            key={row.id}
            rowId={row.id}
            label={row.label}
            value={row.value}
            copiedId={copiedId}
            onCopy={onCopy}
          />
        ))}
      </div>
    </div>
  )
}