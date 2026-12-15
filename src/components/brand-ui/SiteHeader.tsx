'use client'

import { useCallback, useState } from 'react'
import { Menu, Search, User } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import CartTriggerButton from '@/components/cart/CartTriggerButton'
import EditorialSearchOverlay from '@/components/editorial/EditorialSearchOverlay'
import CampaignBar from '@/components/brand-ui/CampaignBar'
import Nav from '@/components/brand-ui/Nav'
import MobileMenu from '@/components/brand-ui/MobileMenu'
import SignatureMark from '@/components/brand-ui/SignatureMark'
import StorefrontHeaderHeight from '@/components/brand-ui/StorefrontHeaderHeight'
import type { EditorialHeaderContent } from '@/types/editorial-home'
import type { CampaignBarMessages } from '@/lib/campaign-bar-copy'
import type { SiteNavItem } from '@/lib/site-navigation'
import { HOME_LINK_LABEL, type HomeHeroLocale } from '@/lib/home-hero'

const FIXED_HEADER_ID = 'storefront-fixed-header'

export type SiteHeaderProps = {
  content: EditorialHeaderContent
  nav: SiteNavItem[]
  campaignBar: CampaignBarMessages
  shippingFallback: Pick<CampaignBarMessages, 'mobile' | 'desktop'>
  locale?: HomeHeroLocale
}

export default function SiteHeader({
  content,
  nav,
  campaignBar,
  shippingFallback,
  locale = 'tr',
}: SiteHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileMenuId = 'storefront-mobile-menu'
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="brand-ui contents" data-brand-preview="drsenol">
      <StorefrontHeaderHeight targetId={FIXED_HEADER_ID} />
      <header id={FIXED_HEADER_ID} className="fixed left-0 right-0 top-0 z-50">
        <CampaignBar {...campaignBar} fallbackMobile={shippingFallback.mobile} fallbackDesktop={shippingFallback.desktop} />

        <div
          data-storefront-toolbar
          className="storefront-toolbar relative mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center px-3 lg:px-6"
        >
          <div className="flex min-w-0 items-center justify-start">
            <button
              type="button"
              className="storefront-tool storefront-only-mobile"
              aria-expanded={menuOpen}
              aria-controls={mobileMenuId}
              onClick={() => setMenuOpen(true)}
              aria-label="Menüyü aç"
              data-header-zone="menu"
            >
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.55} />
            </button>
            <Link
              href="/"
              className="storefront-logo-link storefront-logo-link--bar"
              aria-label={HOME_LINK_LABEL}
              data-header-zone="logo"
            >
              <SignatureMark tone="forest" />
            </Link>
          </div>

          <div className="flex min-w-0 items-center justify-center lg:overflow-visible">
            <Nav items={nav} className="storefront-nav storefront-only-desktop min-w-0" />
          </div>

          <div className="flex shrink-0 items-center justify-end" data-header-zone="actions">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                setSearchOpen(true)
              }}
              className="storefront-tool"
              aria-label={content.searchLabel}
              data-header-control="search"
            >
              <Search className="h-[22px] w-[22px]" strokeWidth={1.55} />
            </button>

            <Link href="/hesabim" className="storefront-tool storefront-only-desktop" aria-label={content.accountLabel}>
              <User className="h-[22px] w-[22px]" strokeWidth={1.55} />
            </Link>

            <CartTriggerButton
              labelPrefix={content.cartLabel}
              label={null}
              className="storefront-tool"
              badgeClassName="storefront-cart-count"
            />
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        items={nav}
        id={mobileMenuId}
        accountLabel={content.accountLabel}
        trackingLabel={locale === 'en' ? 'Order tracking' : 'Sipariş takibi'}
      />

      <EditorialSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}