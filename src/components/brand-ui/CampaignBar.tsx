'use client'

import type { CampaignBarMessages } from '@/lib/campaign-bar-copy'
import CampaignBarCountdown from '@/components/brand-ui/CampaignBarCountdown'

type CampaignBarProps = CampaignBarMessages & {
  /** Kampanya dışı statik şerit (sayaç gizlenince kullanılır). */
  fallbackMobile: string
  fallbackDesktop: string
}

function DesktopBar({ text }: { text: string }) {
  const parts = text.split('·').map((p) => p.trim())
  if (parts.length < 2) return <>{text}</>
  return (
    <>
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
    </>
  )
}

function StaticCampaignBar({ mobile, desktop }: { mobile: string; desktop: string }) {
  return (
    <p className="m-0 font-body-sm text-[0.6875rem] font-normal leading-snug text-[var(--brand-color-announcement-text)] sm:text-[0.8125rem]">
      <span className="mx-auto block max-w-full px-0.5 text-center leading-snug sm:hidden">{mobile}</span>
      <span className="mx-auto hidden max-w-full text-center sm:inline">
        <DesktopBar text={desktop} />
      </span>
    </p>
  )
}

/** Üst şerit — kampanya + kargo; aktif kampanyada client sayaç. */
export default function CampaignBar({
  mobile,
  desktop,
  locale,
  campaignActive,
  percent,
  endsAt,
  shippingShort,
  shippingLong,
  fallbackMobile,
  fallbackDesktop,
}: CampaignBarProps) {
  return (
    <div className="bg-announcement px-2 py-2.5 sm:px-[var(--brand-container-padding)]">
      {campaignActive ? (
        <CampaignBarCountdown
          locale={locale}
          endsAt={endsAt}
          percent={percent}
          shippingShort={shippingShort}
          shippingLong={shippingLong}
          staticMobile={mobile}
          staticDesktop={desktop}
          fallbackMobile={fallbackMobile}
          fallbackDesktop={fallbackDesktop}
        />
      ) : (
        <StaticCampaignBar mobile={mobile} desktop={desktop} />
      )}
    </div>
  )
}