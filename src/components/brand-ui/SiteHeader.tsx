'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { Menu, Search, User } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import CartTriggerButton from '@/components/cart/CartTriggerButton'
import EditorialSearchOverlay from '@/components/editorial/EditorialSearchOverlay'
import BrandWordmark from '@/components/brand-ui/BrandWordmark'
import { getEditorialImageUrl } from '@/lib/images'
import CampaignBar from '@/components/brand-ui/CampaignBar'
import Nav from '@/components/brand-ui/Nav'
import MobileMenu from '@/components/brand-ui/MobileMenu'
import StorefrontHeaderHeight from '@/components/brand-ui/StorefrontHeaderHeight'

const FIXED_HEADER_ID = 'storefront-fixed-header'
import type { EditorialHeaderContent } from '@/types/editorial-home'
import type { CampaignBarMessages } from '@/lib/campaign-bar-copy'
import type { SiteNavItem } from '@/lib/site-navigation'

export type SiteHeaderProps = {
  content: EditorialHeaderContent
  nav: SiteNavItem[]
  campaignBar: CampaignBarMessages
  shippingFallback: Pick<CampaignBarMessages, 'mobile' | 'desktop'>
}

export default function SiteHeader({ content, nav, campaignBar, shippingFallback }: SiteHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileMenuId = 'storefront-mobile-menu'
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="brand-ui contents" data-brand-preview="drsenol">
      <StorefrontHeaderHeight targetId={FIXED_HEADER_ID} />
      <header
        id={FIXED_HEADER_ID}
        className="fixed left-0 right-0 top-0 z-50 bg-[var(--brand-color-surface)]/95 backdrop-blur-md"
      >
        <CampaignBar {...campaignBar} fallbackMobile={shippingFallback.mobile} fallbackDesktop={shippingFallback.desktop} />

        <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-[var(--brand-color-outline)] px-[var(--brand-container-padding)] lg:h-[4.5rem]">
          <div className="flex min-w-0 items-center gap-2 justify-self-start">
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center text-on-surface lg:hidden"
              aria-expanded={menuOpen}
              aria-controls={mobileMenuId}
              onClick={() => setMenuOpen(true)}
              aria-label="Menüyü aç"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <Link href="/" className="shrink-0" aria-label="Dr. Şenol — anasayfa">
              {content.logo ? (
                <Image
                  src={getEditorialImageUrl(content.logo.src)}
                  alt={content.logo.alt}
                  width={160}
                  height={32}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <BrandWordmark />
              )}
            </Link>
          </div>

          <Nav items={nav} className="hidden min-w-0 justify-self-center lg:block" />

          <div className="flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface lg:h-auto lg:w-auto lg:gap-1.5"
              aria-label={content.searchLabel}
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="hidden font-nav-caps text-[0.6875rem] uppercase tracking-[0.14em] xl:inline">
                {content.searchLabel}
              </span>
            </button>

            <Link
              href="/hesabim"
              className="hidden items-center gap-1.5 text-on-surface-variant transition-colors hover:text-on-surface lg:flex"
              aria-label={content.accountLabel}
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="hidden font-nav-caps text-[0.6875rem] uppercase tracking-[0.14em] xl:inline">
                {content.accountLabel}
              </span>
            </Link>

            <CartTriggerButton
              countInLabel
              labelPrefix={content.cartLabel}
              label={null}
              className="flex items-center gap-1.5 text-on-surface-variant transition-colors hover:text-on-surface"
              badgeClassName="inline-flex min-h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-[var(--brand-color-cart-badge-bg)] px-1 font-body-sm text-[0.625rem] font-medium leading-none text-[var(--brand-color-cart-badge-text)]"
            />
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} items={nav} id={mobileMenuId} />

      <EditorialSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}