'use client'

type CampaignBarProps = {
  message: string
}

/** Tek satır kampanya + ücretsiz kargo şeridi (forest green). */
export default function CampaignBar({ message }: CampaignBarProps) {
  return (
    <div className="bg-announcement px-[var(--brand-container-padding)] py-2 text-center">
      <p className="brand-ui-campaign-bar m-0 font-body-sm text-[0.75rem] leading-snug text-[var(--brand-color-announcement-text)]">
        {message}
      </p>
    </div>
  )
}