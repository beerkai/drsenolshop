'use client'

import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'
import GoldyliumSubnav from './GoldyliumSubnav'

export default function GoldyliumHeader({ showSubnav }: { showSubnav: boolean }) {
  const { itemCount, openCart } = useCart()

  return (
    <header>
      <div className="goldylium-topbar" role="status">
        <span lang="en">GOLDYLIUM</span>
        <span aria-hidden> ✧ </span>
        <span>Parfüm seçkisi</span>
      </div>
      <nav className="goldylium-nav" aria-label="Ana menü">
        <Link href="/" className="goldylium-logo" lang="en">
          GOLDYLIUM
        </Link>
        <div className="goldylium-nav-links">
          <Link href="/koleksiyon">Parfümler</Link>
          <Link href="/iletisim">İletişim</Link>
        </div>
        <button type="button" className="goldylium-cart-btn" onClick={openCart}>
          Sepet ({itemCount})
        </button>
      </nav>
      {showSubnav ? <GoldyliumSubnav /> : null}
    </header>
  )
}