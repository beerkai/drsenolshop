'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { Menu, Search, User } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import CartTriggerButton from '@/components/cart/CartTriggerButton'
import EditorialSearchOverlay from '@/components/editorial/EditorialSearchOverlay'
import EditorialWordmark from '@/components/editorial/EditorialWordmark'
import { getEditorialImageUrl } from '@/lib/images'
import CampaignBar from '@/components/brand-ui/CampaignBar'
import Nav from '@/components/brand-ui/Nav'
import MobileMenu from '@/components/brand-ui/MobileMenu'
import type { EditorialHeaderContent } from '@/types/editorial-home'
import type { CampaignBarMessages } from '@/lib/campaign-bar-copy'
import type { SiteNavItem } from '@/lib/site-navigation'

export type SiteHeaderProps = {
  content: EditorialHeaderContent
  nav: SiteNavItem[]
  campaignBar: CampaignBarMessages
}

export default function SiteHeader({ content, nav, campaignBar }: SiteHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileMenuId = 'storefront-mobile-menu'
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="brand-ui contents" data-brand-preview="drsenol">
      <header className="fixed left-0 right-0 top-0 z-50 bg-[var(--brand-color-surface)]/95 backdrop-blur-md">
        <CampaignBar mobile={campaignBar.mobile} desktop={campaignBar.desktop} />

        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 border-b border-[var(--brand-color-outline)] px-[var(--brand-container-padding)] lg:h-[4.5rem]">
          <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-initial lg:gap-8">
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

            <Link href="/" className="shrink-0 lg:mr-2" aria-label="Dr. Şenol — anasayfa">
              {content.logo ? (
                <Image
                  src={getEditorialImageUrl(content.logo.src)}
                  alt={content.logo.alt}
                  width={160}
                  height={32}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <EditorialWordmark text={content.wordmark?.text} year={content.wordmark?.year} />
              )}
            </Link>

            <Nav items={nav} className="hidden min-w-0 lg:block" />
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-5">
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
              label={
                <span className="hidden font-nav-caps text-[0.6875rem] uppercase tracking-[0.14em] sm:inline">
                  {content.cartLabel}
                </span>
              }
              className="flex items-center gap-1.5 text-on-surface-variant transition-colors hover:text-on-surface"
              badgeClassName="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-color-accent)] px-1 font-mono text-[10px] font-semibold leading-none text-[var(--brand-color-on-accent)]"
            />
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} items={nav} id={mobileMenuId} />

      <EditorialSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}