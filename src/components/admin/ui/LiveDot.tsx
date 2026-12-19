'use client'

import { useEffect, useState } from 'react'

type State = 'live' | 'idle' | 'offline'

interface Props {
  /** "live" = kırmızı pulse; "idle" = yeşil sabit; "offline" = gri sabit */
  state?: State
  label?: string
  /** false → yalnızca nokta (mobil üst çubuk) */
  showLabel?: boolean
}

const STATE_LABEL: Record<State, string> = {
  live: 'CANLI',
  idle: 'BAĞLI',
  offline: 'ÇEVRİMDIŞI',
}

export function LiveDot({ state = 'idle', label, showLabel = true }: Props) {
  const text = label ?? STATE_LABEL[state]
  const dotClass = ['pn-live-dot', state === 'idle' && 'is-idle', state === 'offline' && 'is-offline']
    .filter(Boolean)
    .join(' ')
  const labelClass = ['pn-live-status', state === 'live' && 'is-live', state === 'offline' && 'is-offline']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={['pn-live-status-wrap', !showLabel && 'is-dot-only'].filter(Boolean).join(' ')}>
      <span className={dotClass} aria-hidden />
      {showLabel ? <span className={labelClass}>{text}</span> : null}
    </span>
  )
}

/** Bağlantı durumunu otomatik takip eden wrapper — pencere visibility/online event'lerini dinler */
export function AutoLiveDot({ showLabel = true }: { showLabel?: boolean }) {
  const [state, setState] = useState<State>('idle')

  useEffect(() => {
    const onOnline = () => setState('idle')
    const onOffline = () => setState('offline')
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    if (!navigator.onLine) setState('offline')
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  // Periyodik kısa "canlı" pulse — her 25s'de 3s kırmızıya döner (yaşam belirtisi)
  useEffect(() => {
    if (state === 'offline') return
    const id = setInterval(() => {
      setState('live')
      setTimeout(() => setState((s) => (s === 'live' ? 'idle' : s)), 2500)
    }, 25_000)
    return () => clearInterval(id)
  }, [state])

  return <LiveDot state={state} showLabel={showLabel} />
}
