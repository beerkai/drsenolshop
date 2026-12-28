'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSupabaseBrowser } from '@/lib/supabase-browser'
import { formatPrice } from '@/types'

interface NewOrderEvent {
  id: string
  order_number: string
  customer_name: string
  total_amount: number
  created_at: string
}

type ConnState = 'connected' | 'connecting' | 'disconnected'

function formatClock(d: Date): string {
  return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Pano canlı sipariş bildirimi + tek satırlık bağlantı özeti.
 */
export function RealtimeOrdersBanner({ variant = 'banner' }: { variant?: 'banner' | 'pill' }) {
  const router = useRouter()
  const [event, setEvent] = useState<NewOrderEvent | null>(null)
  const [conn, setConn] = useState<ConnState>('connecting')
  const [lastTick, setLastTick] = useState(() => formatClock(new Date()))

  useEffect(() => {
    const supabase = getSupabaseBrowser()
    if (!supabase) {
      setConn('disconnected')
      return
    }

    const channel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const row = payload.new as Record<string, unknown>
          setEvent({
            id: String(row.id),
            order_number: String(row.order_number ?? ''),
            customer_name: String(row.customer_name ?? '—'),
            total_amount: Number(row.total_amount ?? 0),
            created_at: String(row.created_at ?? new Date().toISOString()),
          })
          setLastTick(formatClock(new Date()))
          setTimeout(() => setEvent(null), 30_000)
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setConn('connected')
          setLastTick(formatClock(new Date()))
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setConn('disconnected')
        } else {
          setConn('connecting')
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const pill = (
    <span
      className={[
        'pn-pano-live-pill',
        conn === 'connected' && 'is-live',
        conn === 'connecting' && 'is-pending',
        conn === 'disconnected' && 'is-off',
      ]
        .filter(Boolean)
        .join(' ')}
      role="status"
    >
      <span className="pn-pano-live-pill__dot" aria-hidden />
      {conn === 'connected' && (
        <>
          Canlı · <span className="pn-mono">{lastTick}</span>
        </>
      )}
      {conn === 'connecting' && <>Bağlanıyor…</>}
      {conn === 'disconnected' && <>Bağlantı koptu</>}
    </span>
  )

  if (!event) {
    if (variant === 'pill') return pill
    return <div style={{ marginBottom: '12px' }}>{pill}</div>
  }

  return (
    <div
      role="status"
      style={{
        animation: 'pn-fadeup 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        marginBottom: '20px',
        padding: '14px 20px',
        backgroundColor: 'var(--ad-surface)',
        border: '1px solid var(--ad-line)',
        borderRadius: 'var(--ad-radius-lg)',
        boxShadow: 'var(--ad-shadow)',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      <span className="pn-live-dot" aria-hidden />
      <div style={{ flex: '1 1 160px', minWidth: 0 }}>
        <p className="pn-eyebrow-muted" style={{ margin: 0 }}>
          Yeni sipariş · <span className="pn-mono">{event.order_number}</span>
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--ad-fg)' }}>
          <strong>{event.customer_name}</strong> ·{' '}
          <span className="pn-mono" style={{ fontSize: '17px', fontWeight: 500 }}>
            {formatPrice(event.total_amount)}
          </span>
        </p>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <Link href={`/admin/siparisler/${event.order_number}`} className="pn-btn pn-btn-primary pn-btn-sm">
          Detay →
        </Link>
        <button
          type="button"
          onClick={() => {
            router.refresh()
            setEvent(null)
          }}
          className="pn-btn pn-btn-secondary pn-btn-sm"
        >
          Yenile
        </button>
        <button type="button" onClick={() => setEvent(null)} aria-label="Kapat" className="pn-icon-btn">
          ✕
        </button>
      </div>
    </div>
  )
}