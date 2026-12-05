'use client'

// ═══════════════════════════════════════════════════════════════
// Yılbaşı şeridi — bitiş tarihi sabittir, sayaç sıfırlanmaz.
// Hidrasyondan önce yalnızca tarih metni; saniye saniye akış mount sonrası.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState } from 'react'
import { getCampaignConfig, isCampaignActive, isSeasonalThemeActive } from '@/lib/campaign'

function Snowflake() {
  return (
    <svg className="ed-campaign-ornament" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 2.5v19M12 7.2l-3.2-3.2M12 7.2l3.2-3.2M12 16.8l-3.2 3.2M12 16.8l3.2 3.2M4.2 12h15.6M7.2 12l-3-3.1M7.2 12l-3 3.1M16.8 12l3-3.1M16.8 12l3 3.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PineSprig() {
  return (
    <svg className="ed-campaign-ornament" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M5 19c6-1 9-5 10-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M9 16.5c.2-2 1.2-3.4 2.6-4.2M12.2 13.2c.4-1.8 1.6-3 3.2-3.6M14.8 10.4c.2-1.6 1.2-2.6 2.6-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="17.2" cy="6.2" r="1.35" className="ed-campaign-berry" />
    </svg>
  )
}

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
  const dressed = isSeasonalThemeActive(at, config)

  return (
    <div className={dressed ? 'ed-campaign ed-campaign-dressed' : 'ed-campaign'} suppressHydrationWarning>
      <p className="ed-campaign-line">
        {dressed ? <Snowflake /> : null}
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
        {dressed ? <PineSprig /> : null}
      </p>
    </div>
  )
}
