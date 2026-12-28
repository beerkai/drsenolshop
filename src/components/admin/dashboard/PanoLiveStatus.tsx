'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowser } from '@/lib/supabase-browser'
import { formatTimeTR } from '@/lib/datetime'

type Conn = 'connected' | 'connecting' | 'disconnected'

interface Props {
  /** Sunucudan gelen ilk saat etiketi (HH:MM) */
  initialTimeLabel: string
}

/** Pano — tek canlı durum pill’i (Realtime bağlantısı + son yenileme saati) */
export function PanoLiveStatus({ initialTimeLabel }: Props) {
  const router = useRouter()
  const [conn, setConn] = useState<Conn>('connecting')
  const [timeLabel, setTimeLabel] = useState(initialTimeLabel)

  useEffect(() => {
    const supabase = getSupabaseBrowser()
    if (!supabase) {
      setConn('disconnected')
      return
    }

    const channel = supabase
      .channel('admin-orders-realtime-status')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        () => {
          setTimeLabel(formatTimeTR(new Date()).slice(0, 5))
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setConn('connected')
        else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') setConn('disconnected')
        else setConn('connecting')
      })

    const onVis = () => {
      if (document.visibilityState === 'visible') {
        setTimeLabel(formatTimeTR(new Date()).slice(0, 5))
        router.refresh()
      }
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      document.removeEventListener('visibilitychange', onVis)
      supabase.removeChannel(channel)
    }
  }, [router])

  const tone =
    conn === 'connected' ? 'is-live' : conn === 'connecting' ? 'is-wait' : 'is-off'

  const label =
    conn === 'connected'
      ? `Canlı · ${timeLabel}`
      : conn === 'connecting'
        ? 'Bağlanıyor…'
        : 'Bağlantı koptu'

  return (
    <span className={['pn-live-pill', tone].join(' ')} role="status">
      <i className="pn-ldot" aria-hidden />
      {label}
    </span>
  )
}