'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { KIS_ISIGI_SALE_ENDS_AT } from '@/lib/signature-bundles'

type Remaining = { days: number; hours: number; minutes: number; seconds: number }

function clampRemaining(ms: number): Remaining {
  const total = Math.max(0, ms)
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1_000),
  }
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

/** Yalnızca Kış Işığı ürün sayfası — özel %40 rozeti ve geri sayım */
export default function KisIsigiProductPromo({ discountPercent }: { discountPercent: number }) {
  const [hydrated, setHydrated] = useState(false)
  const [remaining, setRemaining] = useState<Remaining | null>(null)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    const endMs = Date.parse(KIS_ISIGI_SALE_ENDS_AT)
    if (!Number.isFinite(endMs)) return

    const tick = () => {
      const left = endMs - Date.now()
      if (left <= 0) {
        setRemaining(null)
        return
      }
      setRemaining(clampRemaining(left))
    }

    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [hydrated])

  if (!hydrated) return null

  return (
    <div
      className="kis-isigi-promo"
      style={{
        marginTop: '16px',
        padding: '14px 16px',
        border: '1px solid #C9A961',
        backgroundColor: 'rgba(201, 169, 97, 0.08)',
      }}
    >
      <style>{`
        .kis-isigi-promo__badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          background: #1a2e1a;
          color: #f4f0e8;
          font-family: var(--font-jetbrains-mono, ui-monospace, monospace);
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .kis-isigi-promo__count {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
          font-family: var(--font-jetbrains-mono, ui-monospace, monospace);
          font-size: 12px;
          color: #3a3328;
        }
        .kis-isigi-promo__chip {
          min-width: 2.5rem;
          padding: 4px 6px;
          text-align: center;
          background: #f4f0e8;
          border: 1px solid #e0d8c8;
          font-variant-numeric: tabular-nums;
        }
        @media (max-width: 640px) {
          .kis-isigi-promo { padding: 12px !important; }
        }
      `}</style>
      <span className="kis-isigi-promo__badge" lang="tr">
        Yılbaşı seçkisi · %{discountPercent} indirim
      </span>
      <p
        style={{
          margin: '10px 0 0',
          fontFamily: 'var(--font-inter)',
          fontSize: '13px',
          lineHeight: 1.5,
          color: '#5c5548',
        }}
      >
        Bu paket 31 Ocak 2027’ye kadar sipariş verilebilir. Süre sonunda listeleme kapanır; daha önce
        verilen siparişler etkilenmez.
      </p>
      {remaining ? (
        <div className="kis-isigi-promo__count" aria-live="polite">
          <span style={{ alignSelf: 'center', marginRight: 4 }}>Bitmesine</span>
          <span className="kis-isigi-promo__chip">{remaining.days} g</span>
          <span className="kis-isigi-promo__chip">{pad2(remaining.hours)} s</span>
          <span className="kis-isigi-promo__chip">{pad2(remaining.minutes)} dk</span>
          <span className="kis-isigi-promo__chip">{pad2(remaining.seconds)} sn</span>
        </div>
      ) : (
        <p style={{ margin: '10px 0 0', fontSize: '13px', color: '#7a6e58' }}>
          Satış süresi sona erdi.{' '}
          <Link href="/kategori/signature" style={{ textDecoration: 'underline' }}>
            Signature koleksiyonuna dönün
          </Link>
          .
        </p>
      )}
    </div>
  )
}