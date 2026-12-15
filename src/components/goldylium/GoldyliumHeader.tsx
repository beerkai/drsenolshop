'use client'

import { useEffect, useState } from 'react'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'
import { getCampaignConfig } from '@/lib/campaign'
import EditorialSearchOverlay from '@/components/editorial/EditorialSearchOverlay'

const CAMPAIGN_END_MS = Date.parse(getCampaignConfig().endsAt)

function formatRemaining(ms: number): string {
  const days = Math.floor(ms / 86_400_000)
  const hours = Math.floor((ms % 86_400_000) / 3_600_000)
  const minutes = Math.floor((ms % 3_600_000) / 60_000)
  return `${days}g ${String(hours).padStart(2, '0')}sa ${String(minutes).padStart(2, '0')}dk`
}

function GoldyliumCountdown() {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const remaining = now === null ? null : CAMPAIGN_END_MS - now
  if (remaining === null || remaining <= 0) {
    return <span>Parfüm seçkisi</span>
  }

  return (
    <span className="goldylium-countdown">
      Yılbaşı %30
      <span aria-hidden> · </span>
      <span className="goldylium-countdown__time">{formatRemaining(remaining)}</span>
    </span>
  )
}

export default function GoldyliumHeader() {
  const { itemCount, openCart } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header>
      <div className="goldylium-topbar" role="status">
        <span lang="en">GOLDYLIUM</span>
        <span aria-hidden> ✧ </span>
        <GoldyliumCountdown />
      </div>
      <nav className="goldylium-nav" aria-label="Ana menü">
        <button
          type="button"
          className="goldylium-icon-btn goldylium-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="goldylium-mobile-links"
          aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X strokeWidth={1.5} size={18} /> : <Menu strokeWidth={1.5} size={18} />}
        </button>
        <Link href="/" className="goldylium-logo" lang="en" onClick={() => setMenuOpen(false)}>
          GOLDYLIUM
        </Link>
        <div
          id="goldylium-mobile-links"
          className={`goldylium-nav-links${menuOpen ? ' is-open' : ''}`}
        >
          <Link href="/koleksiyon" onClick={() => setMenuOpen(false)}>
            Parfümler
          </Link>
          <Link href="/iletisim" onClick={() => setMenuOpen(false)}>
            İletişim
          </Link>
        </div>
        <div className="goldylium-nav-actions">
          <button
            type="button"
            className="goldylium-icon-btn"
            aria-label="Parfüm ara"
            onClick={() => {
              setMenuOpen(false)
              setSearchOpen(true)
            }}
          >
            <Search strokeWidth={1.5} size={18} />
          </button>
          <button
            type="button"
            className="goldylium-cart-btn"
            onClick={openCart}
            aria-label={`Sepet, ${itemCount} ürün`}
          >
            <span className="goldylium-cart-btn__full">Sepet ({itemCount})</span>
            <span className="goldylium-cart-btn__compact" aria-hidden>
              <ShoppingBag strokeWidth={1.5} size={18} />
              <span>{itemCount}</span>
            </span>
          </button>
        </div>
      </nav>
      <EditorialSearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        placeholder="Parfüm ara…"
        emptyHint="Aramak için en az 2 karakter yazın."
      />
    </header>
  )
}
