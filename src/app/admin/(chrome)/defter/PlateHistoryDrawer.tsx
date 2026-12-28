'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { formatPrice } from '@/types'
import { Badge } from '@/components/admin/ui/Badge'
import type { LedgerEntry } from '@/lib/ledger'
import { formatPlateForDisplay } from '@/lib/ledger-input'

interface Props {
  plate: string
  onClose: () => void
}

export default function PlateHistoryDrawer({ plate, onClose }: Props) {
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const ac = new AbortController()
    setEntries(null)
    setError(null)
    fetch(`/api/admin/defter/plate/${encodeURIComponent(plate)}`, { signal: ac.signal })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setEntries(data.entries as LedgerEntry[])
        else setError(data.message ?? 'Hata')
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError('Ağ hatası')
      })
    return () => ac.abort()
  }, [plate])

  const totals = entries
    ? entries.reduce(
        (acc, e) => ({
          count: acc.count + 1,
          total: acc.total + Number(e.sale_amount ?? 0),
          guideTotal: acc.guideTotal + (e.has_guide ? Number(e.guide_commission ?? 0) : 0),
        }),
        { count: 0, total: 0, guideTotal: 0 },
      )
    : null

  if (!mounted) return null

  return createPortal(
    <>
      <div className="ad-sheet-backdrop ad-plate-backdrop" onClick={onClose} aria-hidden />
      <section
        role="dialog"
        aria-label={`${formatPlateForDisplay(plate)} plaka geçmişi`}
        className="ad-plate-panel"
      >
        <div className="ad-plate-panel__grab" aria-hidden />
        <header className="ad-plate-panel__head">
          <div className="ad-plate-panel__title-block">
            <p className="pn-eyebrow" style={{ marginBottom: '4px' }}>
              Plaka geçmişi
            </p>
            <h2 className="pn-mono ad-plate-panel__plate">{formatPlateForDisplay(plate)}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Kapat" className="pn-icon-btn ad-plate-panel__close">
            ✕
          </button>
        </header>

        {totals && totals.count > 0 && (
          <div className="ad-plate-kpis pn-mono">
            <div className="ad-plate-kpi">
              <span className="ad-plate-kpi__label">Ziyaret</span>
              <span className="ad-plate-kpi__value">{totals.count}</span>
            </div>
            <div className="ad-plate-kpi">
              <span className="ad-plate-kpi__label">Toplam</span>
              <span className="ad-plate-kpi__value is-gold">{formatPrice(totals.total)}</span>
            </div>
            <div className="ad-plate-kpi">
              <span className="ad-plate-kpi__label">Rehber</span>
              <span className="ad-plate-kpi__value">{formatPrice(totals.guideTotal)}</span>
            </div>
          </div>
        )}

        <div className="ad-plate-panel__body">
          {error ? (
            <p style={{ color: 'var(--ad-danger)', fontSize: '13px' }}>{error}</p>
          ) : entries === null ? (
            <p style={{ color: 'var(--ad-fg-faint)', fontSize: '13px' }}>Yükleniyor…</p>
          ) : entries.length === 0 ? (
            <div className="pn-empty">
              <p className="pn-empty-title">Geçmiş kayıt yok.</p>
              <p className="pn-empty-hint">Bu plaka için ilk ziyaret.</p>
            </div>
          ) : (
            <div className="ad-plate-visits">
              {entries.map((e) => (
                <PlateVisitCard key={e.id} e={e} onClose={onClose} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>,
    document.body,
  )
}

function PlateVisitCard({ e, onClose }: { e: LedgerEntry; onClose: () => void }) {
  return (
    <div className="ad-plate-visit">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
        <Link
          href={`/admin/defter?date=${e.entry_date}`}
          onClick={onClose}
          className="pn-mono"
          style={{ fontSize: '12px', color: 'var(--ad-gold-deep)', textDecoration: 'none' }}
        >
          {new Date(e.entry_date + 'T12:00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}
          {' · '}
          <span style={{ color: 'var(--ad-fg-faint)' }}>{e.entry_time?.slice(0, 5)}</span>
        </Link>
        <Badge tone={e.payment_method === 'card' ? 'info' : 'success'}>{e.payment_method === 'card' ? 'Kart' : 'Nakit'}</Badge>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
        <span style={{ color: 'var(--ad-fg-muted)', fontSize: '12px' }}>{e.employee_name ?? '— çalışan yok —'}</span>
        <span className="pn-mono" style={{ fontSize: '17px', fontWeight: 500, color: 'var(--ad-fg)' }}>
          {formatPrice(Number(e.sale_amount))}
        </span>
      </div>
      {e.has_guide && e.guide_commission != null && (
        <p className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-gold-deep)', margin: '2px 0 4px' }}>
          rehber: {formatPrice(Number(e.guide_commission))} · {e.guide_paid ? 'ödendi' : 'ödenmedi'}
        </p>
      )}
      {e.notes && (
        <p style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', fontStyle: 'italic', margin: '6px 0 0' }}>{e.notes}</p>
      )}
    </div>
  )
}