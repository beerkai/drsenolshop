'use client'

import { useCallback, useState, type DragEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@/components/admin/toast/toast'
import { formatInvoiceSentAt, ORDER_INVOICE_MAX_BYTES } from '@/lib/order-invoices'

interface Props {
  orderId: string
  invoiceFilename: string | null
  invoiceSentAt: string | null
  invoiceSentTo: string | null
  hasStoredInvoice: boolean
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function DropZone({
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onPick,
  accept,
  file,
  uploading,
}: {
  dragOver: boolean
  onDragOver: (e: DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent) => void
  onPick: (f: File) => void
  accept: string
  file: File | null
  uploading: boolean
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{
        border: `2px dashed ${dragOver ? 'var(--ad-gold-deep)' : 'var(--ad-line)'}`,
        borderRadius: '4px',
        padding: '24px 16px',
        textAlign: 'center',
        backgroundColor: dragOver ? 'var(--ad-gold-faint)' : 'transparent',
        transition: 'border-color 0.15s, background-color 0.15s',
        opacity: uploading ? 0.6 : 1,
        pointerEvents: uploading ? 'none' : 'auto',
      }}
    >
      <input
        type="file"
        accept={accept}
        id="order-invoice-file"
        style={{ display: 'none' }}
        disabled={uploading}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onPick(f)
          e.target.value = ''
        }}
      />
      <label htmlFor="order-invoice-file" style={{ cursor: 'pointer', display: 'block' }}>
        <p style={{ margin: '0 0 6px', fontSize: '14px', color: 'var(--ad-fg)' }}>
          Dosyayı buraya sürükleyin veya tıklayarak seçin
        </p>
        <p className="pn-mono" style={{ margin: 0, fontSize: '10px', color: 'var(--ad-fg-faint)' }}>
          PDF, XML veya HTML · en fazla 10 MB
        </p>
      </label>
      {file && (
        <p className="pn-mono" style={{ margin: '12px 0 0', fontSize: '11px', color: 'var(--ad-gold-deep)' }}>
          {file.name} · {formatBytes(file.size)}
        </p>
      )}
    </div>
  )
}

export default function OrderInvoiceCard({
  orderId,
  invoiceFilename,
  invoiceSentAt,
  invoiceSentTo,
  hasStoredInvoice,
}: Props) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)

  const accept = '.pdf,.xml,.html,.htm,application/pdf,application/xml,text/xml,text/html'

  const pickFile = useCallback((next: File | null) => {
    if (!next) {
      setFile(null)
      return
    }
    if (next.size > ORDER_INVOICE_MAX_BYTES) {
      toast.error('Dosya en fazla 10 MB olabilir.')
      return
    }
    setFile(next)
  }, [])

  async function handleUpload() {
    if (!file) {
      toast.error('Önce bir e-fatura dosyası seçin.')
      return
    }

    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)

      const res = await fetch(`/api/admin/orders/${orderId}/invoice`, {
        method: 'POST',
        body: form,
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.ok) {
        toast.error(data.message ?? 'Yükleme veya gönderim başarısız.')
        if (data.uploaded) {
          router.refresh()
        }
        return
      }

      toast.success(data.message ?? 'E-fatura gönderildi.')
      setFile(null)
      router.refresh()
    } catch {
      toast.error('Ağ hatası.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="pn-card" style={{ marginTop: '20px' }}>
      <p className="pn-eyebrow-muted" style={{ marginBottom: '14px' }}>
        E-Fatura
      </p>

      {hasStoredInvoice && (
        <div
          style={{
            marginBottom: '16px',
            padding: '14px 16px',
            backgroundColor: 'var(--ad-surface-2)',
            border: '1px solid var(--ad-line-faint)',
            fontSize: '13px',
            lineHeight: 1.6,
          }}
        >
          {invoiceSentAt ? (
            <p style={{ margin: '0 0 8px', color: 'var(--ad-fg)' }}>
              <span
                className="pn-mono"
                style={{
                  fontSize: '10px',
                  letterSpacing: '0.2em',
                  color: 'var(--ad-gold-deep)',
                  textTransform: 'uppercase',
                }}
              >
                Gönderildi
              </span>
            </p>
          ) : (
            <p style={{ margin: '0 0 8px', color: 'var(--ad-fg-muted)' }}>
              Fatura yüklendi; müşteriye henüz iletilmedi veya gönderim kaydı eksik.
            </p>
          )}
          <p style={{ margin: '0 0 4px', color: 'var(--ad-fg)' }}>
            <strong>Dosya:</strong> {invoiceFilename ?? '—'}
          </p>
          {invoiceSentAt && (
            <p style={{ margin: '0 0 4px', color: 'var(--ad-fg-muted)' }}>
              <strong>Gönderim (TSİ):</strong> {formatInvoiceSentAt(invoiceSentAt)}
            </p>
          )}
          {invoiceSentTo && (
            <p style={{ margin: 0, color: 'var(--ad-fg-muted)' }}>
              <strong>Alıcı:</strong> {invoiceSentTo}
            </p>
          )}
          <a
            href={`/api/admin/orders/${orderId}/invoice`}
            target="_blank"
            rel="noopener noreferrer"
            className="pn-btn pn-btn-sm pn-btn-secondary"
            style={{ marginTop: '12px', display: 'inline-block', textDecoration: 'none' }}
          >
            Faturayı indir / görüntüle
          </a>
        </div>
      )}

      <DropZone
        dragOver={dragOver}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const dropped = e.dataTransfer.files?.[0]
          if (dropped) pickFile(dropped)
        }}
        onPick={(f) => pickFile(f)}
        accept={accept}
        file={file}
        uploading={uploading}
      />

      <button
        type="button"
        className="pn-btn pn-btn-primary"
        style={{ width: '100%', marginTop: '14px' }}
        disabled={uploading || !file}
        onClick={() => void handleUpload()}
      >
        {uploading ? 'Yükleniyor ve gönderiliyor…' : 'Yükle ve Müşteriye Gönder'}
      </button>

      {hasStoredInvoice && (
        <p style={{ margin: '10px 0 0', fontSize: '11px', color: 'var(--ad-fg-faint)', lineHeight: 1.5 }}>
          Yeni dosya yüklerseniz önceki fatura değiştirilir ve müşteriye yeniden gönderilir.
        </p>
      )}
    </div>
  )
}