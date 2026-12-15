'use client'

import { Snowflake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getCampaignConfig, isCampaignActive } from '@/lib/campaign'

const CHIP_TEXT = '#fdfbf6'
const CHIP_ICON = '#cfb17c'
const CREAM_CHIP_BG = 'rgb(246 238 220 / 0.18)'

type Remaining = {
  days: number
  hours: number
  minutes: number
}

function clampRemaining(ms: number): Remaining {
  const total = Math.max(0, ms)
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
  }
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

function StaticLines({
  mobile,
  desktop,
}: {
  mobile: string
  desktop: string
}) {
  const parts = desktop.split('·').map((p) => p.trim())
  const desktopNode =
    parts.length >= 2 ? (
      <span className="mx-auto hidden max-w-full text-center lg:inline">
        {parts.map((part, i) => (
          <span key={part}>
            {i > 0 ? (
              <span className="px-2 text-[var(--brand-color-footer-accent)]" aria-hidden>
                ✦
              </span>
            ) : null}
            {part}
          </span>
        ))}
      </span>
    ) : (
      <span className="mx-auto hidden max-w-full text-center lg:inline">{desktop}</span>
    )

  return (
    <p className="m-0 font-body-sm text-[0.6875rem] font-normal leading-snug text-[var(--brand-color-announcement-text)] sm:text-[0.8125rem]">
      <span className="mx-auto block max-w-full px-0.5 text-center leading-snug lg:hidden">{mobile}</span>
      {desktopNode}
    </p>
  )
}

function CountdownChips({ value, locale }: { value: Remaining; locale: 'tr' | 'en' }) {
  const unitG = locale === 'en' ? 'd' : 'g'
  const unitH = locale === 'en' ? 'h' : 's'
  const unitM = locale === 'en' ? 'm' : 'dk'

  const chip = (n: number, unit: string) => (
    <span className="inline-flex items-baseline gap-0.5">
      <span
        className="inline-flex min-w-[1.35rem] items-center justify-center rounded-[4px] px-1 py-px font-medium tabular-nums leading-none"
        style={{ backgroundColor: CREAM_CHIP_BG, color: CHIP_TEXT }}
      >
        {unit === unitG ? n : pad2(n)}
      </span>
      <span className="text-[0.85em] opacity-90">{unit}</span>
    </span>
  )

  return (
    <span className="inline-flex flex-wrap items-baseline justify-center gap-x-1 gap-y-0.5">
      {chip(value.days, unitG)}
      {chip(value.hours, unitH)}
      {chip(value.minutes, unitM)}
    </span>
  )
}

export type CampaignBarCountdownProps = {
  locale: 'tr' | 'en'
  endsAt: string
  percent: number
  shippingShort: string
  shippingLong: string
  staticMobile: string
  staticDesktop: string
  fallbackMobile: string
  fallbackDesktop: string
}

/** Kampanya bitişine kadar tick; bittiğinde kargo-only statik metin. */
export default function CampaignBarCountdown({
  locale,
  endsAt,
  percent,
  shippingShort,
  shippingLong,
  staticMobile,
  staticDesktop,
  fallbackMobile,
  fallbackDesktop,
}: CampaignBarCountdownProps) {
  const [hydrated, setHydrated] = useState(false)
  const [remaining, setRemaining] = useState<Remaining | null>(null)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    const config = getCampaignConfig()
    const endMs = Date.parse(endsAt)
    if (!Number.isFinite(endMs)) {
      setRemaining(null)
      return
    }

    const tick = () => {
      const now = Date.now()
      if (!isCampaignActive(now, config)) {
        setRemaining(null)
        return
      }
      const left = endMs - now
      if (left <= 0) {
        setRemaining(null)
        return
      }
      setRemaining(clampRemaining(left))
    }

    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [endsAt, hydrated])

  if (!hydrated) {
    return <StaticLines mobile={staticMobile} desktop={staticDesktop} />
  }

  if (!remaining) {
    return <StaticLines mobile={fallbackMobile} desktop={fallbackDesktop} />
  }

  const offerTr = `Yılbaşına özel %${percent}`
  const offerEn = `New Year ${percent}% off`
  const endsLabelTr = 'Bitmesine'
  const endsLabelEn = 'Ends in'

  const star = (
    <Snowflake
      className="mx-0.5 inline-block h-3 w-3 shrink-0 align-[-0.15em] opacity-90"
      style={{ color: CHIP_ICON }}
      strokeWidth={1.25}
      aria-hidden
    />
  )

  const sep = (
    <span className="mx-1.5 inline-block text-[var(--brand-color-footer-accent)]" aria-hidden>
      ✦
    </span>
  )

  const offerMobileTr = `Yılbaşı %${percent}`
  const offerMobileEn = `New Year ${percent}%`

  return (
    <div className="mx-auto w-full max-w-[min(100%,44rem)] font-[family-name:var(--font-dm-sans)] tracking-normal">
      <p className="m-0 px-0.5 text-center text-[clamp(0.625rem,2.7vw,0.6875rem)] font-normal leading-none text-[var(--brand-color-announcement-text)] lg:hidden">
        <span className="inline-flex max-w-full flex-nowrap items-center justify-center gap-x-1 whitespace-nowrap">
          <span>{locale === 'tr' ? offerMobileTr : offerMobileEn}</span>
          <span className="text-[var(--brand-color-footer-accent)]" aria-hidden>
            ·
          </span>
          {star}
          <CountdownChips value={remaining} locale={locale} />
        </span>
      </p>

      <p className="m-0 hidden text-center text-[0.8125rem] font-normal leading-snug text-[var(--brand-color-announcement-text)] lg:block">
        <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-y-0.5 px-1">
          <span>{locale === 'tr' ? offerTr : offerEn}</span>
          {sep}
          <span className="inline-flex flex-wrap items-baseline justify-center gap-0.5">
            {locale === 'tr' ? endsLabelTr : endsLabelEn}
            {star}
            <CountdownChips value={remaining} locale={locale} />
          </span>
          {sep}
          <span>{shippingLong}</span>
        </span>
      </p>
    </div>
  )
}