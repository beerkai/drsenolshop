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
import type { EditorialHeaderContent } from '@/types/editorial-home'
import type { CampaignBarMessages } from '@/lib/campaign-bar-copy'
import type { SiteNavItem } from '@/lib/site-navigation'

const FIXED_HEADER_ID = 'storefront-fixed-header'

export type SiteHeaderProps = {
  content: EditorialHeaderContent
  nav: SiteNavItem[]
  campaignBar: CampaignBarMessages
  shippingFallback: Pick<CampaignBarMessages, 'mobile' | 'desktop'>
}

function HeaderLogo({
  content,
  compact = false,
  className = '',
}: {
  content: EditorialHeaderContent
  compact?: boolean
  className?: string
}) {
  if (content.logo) {
    return (
      <Image
        src={getEditorialImageUrl(content.logo.src)}
        alt={content.logo.alt}
        width={160}
        height={32}
        className={`h-8 w-auto max-w-full object-contain ${compact ? 'h-7' : ''} ${className}`}
      />
    )
  }
  return <BrandWordmark compact={compact} className={className} />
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

        <div
          data-storefront-toolbar
          className="relative mx-auto grid h-14 max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-1 border-b border-[var(--brand-color-outline)] px-[var(--brand-container-padding)] lg:h-[4.5rem] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-2"
        >
          {/* Mobil: hamburger · Masaüstü: logo */}
          <div className="flex min-w-0 items-center justify-start">
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center text-on-surface lg:hidden"
              aria-expanded={menuOpen}
              aria-controls={mobileMenuId}
              onClick={() => setMenuOpen(true)}
              aria-label="Menüyü aç"
              data-header-zone="menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link
              href="/"
              className="hidden min-w-0 shrink-0 lg:block"
              aria-label="Dr. Şenol — anasayfa"
              data-header-zone="logo"
            >
              <HeaderLogo content={content} />
            </Link>
          </div>

          {/* Mobil logo viewport ortasında (sütun genişliğinden bağımsız). Masaüstü: menü. */}
          <div className="flex min-w-0 items-center justify-center overflow-hidden px-0.5 lg:overflow-visible">
            <Link
              href="/"
              className="absolute left-1/2 top-1/2 z-10 flex min-w-0 max-w-[calc(100%-8.75rem)] -translate-x-1/2 -translate-y-1/2 justify-center lg:hidden"
              aria-label="Dr. Şenol — anasayfa"
              data-header-zone="logo"
            >
              <HeaderLogo content={content} compact className="min-w-0 max-w-full" />
            </Link>
            <Nav items={nav} className="hidden min-w-0 lg:block" />
          </div>

          {/* Arama + sepet (mobil); hesap masaüstü */}
          <div
            className="flex shrink-0 items-center justify-end gap-0.5 sm:gap-1.5 lg:gap-5"
            data-header-zone="actions"
          >
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                setSearchOpen(true)
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface lg:h-auto lg:w-auto lg:gap-1.5"
              aria-label={content.searchLabel}
              data-header-control="search"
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
              className="flex h-10 shrink-0 items-center justify-center gap-1 text-on-surface-variant transition-colors hover:text-on-surface lg:h-auto lg:gap-1.5"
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