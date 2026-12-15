'use client'

type CampaignBarProps = {
  mobile: string
  desktop: string
}

/** Tek satır kampanya + ücretsiz kargo şeridi (forest green). */
export default function CampaignBar({ mobile, desktop }: CampaignBarProps) {
  return (
    <div className="bg-announcement px-2 py-2 text-center sm:px-[var(--brand-container-padding)]">
      <p className="brand-ui-campaign-bar m-0 text-[0.6875rem] leading-none tracking-tight text-[var(--brand-color-announcement-text)] sm:text-[0.75rem] sm:leading-snug sm:tracking-normal">
        <span className="inline-block max-w-full whitespace-nowrap sm:hidden">{mobile}</span>
        <span className="hidden whitespace-nowrap sm:inline">{desktop}</span>
      </p>
    </div>
  )
}