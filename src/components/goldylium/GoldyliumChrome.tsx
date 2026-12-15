import type { ReactNode } from 'react'
import GoldyliumHeader from './GoldyliumHeader'
import GoldyliumFooter from './GoldyliumFooter'
import './goldylium-chrome.css'

export default function GoldyliumChrome({
  children,
  showSubnav = true,
}: {
  children: ReactNode
  showSubnav?: boolean
}) {
  return (
    <div className="brand-ui goldylium-chrome flex min-h-dvh flex-col" data-brand-preview="goldylium">
      <GoldyliumHeader showSubnav={showSubnav} />
      <div className="goldylium-main w-full flex-1">{children}</div>
      <GoldyliumFooter />
    </div>
  )
}