'use client'

// ═══════════════════════════════════════════════════════════════
// Yılbaşı şeridi — bitiş tarihi sabittir, sayaç sıfırlanmaz.
// Hidrasyondan önce yalnızca tarih metni; saniye saniye akış mount sonrası.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState } from 'react'
import { getCampaignConfig, isCampaignActive } from '@/lib/campaign'

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const hh = String(hours).padStart(2, '0')
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  if (days > 0) return `${days} gün ${hh}:${mm}:${ss}`
  return `${hh}:${mm}:${ss}`
}

function formatEnd(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function CampaignBanner() {
  const config = getCampaignConfig()
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  const at = now ?? Date.now()
  if (!isCampaignActive(at, config)) return null

  const endMs = Date.parse(config.endsAt)
  const remaining = now === null ? null : endMs - now

  return (
    <div className="ed-campaign" suppressHydrationWarning>
      <p className="ed-campaign-line">
        <span className="ed-campaign-label">{config.label}</span>
        <span className="ed-campaign-dot" aria-hidden>
          ·
        </span>
        <span>%{config.percent} indirim</span>
        <span className="ed-campaign-dot" aria-hidden>
          ·
        </span>
        {remaining === null ? (
          <span>{formatEnd(config.endsAt)}&apos;e kadar</span>
        ) : remaining <= 0 ? (
          <span>Süre doldu</span>
        ) : (
          <span>
            Bitmesine <time dateTime={config.endsAt}>{formatRemaining(remaining)}</time>
          </span>
        )}
      </p>
    </div>
  )
}
