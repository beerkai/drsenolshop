'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { formatPrice } from '@/types'
import { Badge } from '@/components/admin/ui/Badge'
import { formatPlateForDisplay } from '@/lib/ledger-input'
import type { LedgerEntry } from '@/lib/ledger'

interface Props {
  plate: string
  onClose: () => void
}

export default function PlateHistoryDrawer({ plate, onClose }: Props) {
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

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
        { count: 0, total: 0, guideTotal: 0 }
      )
    : null

  const displayPlate = formatPlateForDisplay(plate)

  const sheet = (
    <>
      <div className="ad-sheet-backdrop plate-history-backdrop" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-label={`${displayPlate} plakanın geçmişi`}
        className="plate-history-sheet"
      >
        <div className="ad-sheet__grab plate-history-sheet__grab--mobile" aria-hidden />
        <div className="plate-history-sheet__head">
          <div className="plate-history-sheet__plate">
            <span className="defter-plate-chip plate-history-sheet__chip">
              <i className="defter-plate-tr">TR</i>
              <b className="defter-plate-num pn-mono">{displayPlate}</b>
            </span>
            <p className="plate-history-sheet__eyebrow">Plaka geçmişi</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Kapat" className="ad-sheet__close pn-icon-btn">✕</button>
        </div>

        <div className="plate-history-sheet__body">
          {totals && totals.count > 0 && (
            <div className="plate-history-kpis pn-mono">
              <div className="plate-history-kpi">
                <span className="plate-history-kpi__label">Ziyaret</span>
                <strong>{totals.count}</strong>
              </div>
              <div className="plate-history-kpi">
                <span className="plate-history-kpi__label">Toplam</span>
                <strong className="is-em">{formatPrice(totals.total)}</strong>
              </div>
              <div className="plate-history-kpi">
                <span className="plate-history-kpi__label">Rehber</span>
                <strong>{formatPrice(totals.guideTotal)}</strong>
              </div>
            </div>
          )}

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
            <div className="plate-history-list">
              {entries.map((e) => {
                const dateLabel = new Date(e.entry_date + 'T12:00:00').toLocaleDateString('tr-TR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
                const timeLabel = e.entry_time?.slice(0, 5) ?? ''
                return (
                <div key={e.id} className="plate-history-list__item">
                  <div className="plate-history-list__row">
                    <Link
                      href={`/admin/defter?date=${e.entry_date}`}
                      onClick={onClose}
                      className="pn-mono plate-history-list__date"
                    >
                      {dateLabel}
                      {timeLabel ? (
                        <>
                          {' · '}
                          <span>{timeLabel}</span>
                        </>
                      ) : null}
                    </Link>
                    <Badge tone={e.payment_method === 'card' ? 'info' : 'success'}>
                      {e.payment_method === 'card' ? 'Kart' : 'Nakit'}
                    </Badge>
                  </div>
                  <div className="plate-history-list__row">
                    <span style={{ color: 'var(--ad-fg-muted)', fontSize: '12px' }}>
                      {e.employee_name ?? '—'}
                    </span>
                    <span className="pn-mono plate-history-list__amount">{formatPrice(Number(e.sale_amount))}</span>
                  </div>
                  {e.has_guide && e.guide_commission != null && (
                    <p className="pn-mono" style={{ fontSize: '12px', color: 'var(--ad-gold-deep)', margin: '4px 0 0' }}>
                      rehber: {formatPrice(Number(e.guide_commission))} · {e.guide_paid ? 'ödendi' : 'ödenmedi'}
                    </p>
                  )}
                  {e.notes && (
                    <p style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', fontStyle: 'italic', margin: '6px 0 0' }}>
                      {e.notes}
                    </p>
                  )}
                </div>
              )})}
            </div>
          )}
        </div>
      </div>
    </>
  )

  if (typeof document === 'undefined') return null
  return createPortal(sheet, document.body)
}