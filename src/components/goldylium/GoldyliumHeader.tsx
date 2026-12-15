'use client'

import { ShoppingBag } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'

export default function GoldyliumHeader() {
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
      </nav>
    </header>
  )
}