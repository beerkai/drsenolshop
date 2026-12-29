'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { IconSearch } from '../ui/Icon'
import { useCommandPalette } from '../command/CommandProvider'
import { MobileNav } from './MobileNav'
import { AdminBrandMark } from './AdminBrandMark'
import { notifyAdminChromeOverlayOpen } from '@/lib/admin-chrome-overlay'

const PATH_LABELS: Record<string, string> = {
  admin: 'Pano',
  siparisler: 'Siparişler',
  urunler: 'Ürünler',
  musteriler: 'Müşteriler',
  analitik: 'Analitik',
  raporlar: 'Aylık rapor',
  stok: 'Stok',
  notlarim: 'Notlarım',
  gunluk: 'Notlarım',
  defter: 'Defter',
  hafta: 'Haftalık',
  arsiv: 'Arşiv',
  ayarlar: 'Ayarlar',
  site: 'Site',
  vitrin: 'Vitrin',
  icerik: 'Metinler',
  epostalar: 'E-postalar',
  tema: 'Tema',
  gorseller: 'Görseller',
  analizler: 'Analizler',
  seritler: 'Şeritler',
  kategoriler: 'Kategoriler',
  yorumlar: 'Yorumlar',
  kuponlar: 'Kuponlar',
  indirimler: 'İndirimler',
  seri: 'Seri Giriş',
}

function titleFor(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean)
  const last = segments[segments.length - 1]
  if (!last || last === 'admin') return 'Pano'
  if (last === 'raporlar' && segments.includes('defter')) return 'Defter raporları'
  return PATH_LABELS[last] ?? 'Yönetim'
}

export function MobileHeader({ pendingOrders }: { pendingOrders?: number }) {
  const pathname = usePathname()
  const { open: openCommandPalette } = useCommandPalette()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    const open = () => setMobileNavOpen(true)
    window.addEventListener('pn-open-mobile-nav', open)
    return () => window.removeEventListener('pn-open-mobile-nav', open)
  }, [])

  useEffect(() => {
    if (mobileNavOpen) notifyAdminChromeOverlayOpen()
  }, [mobileNavOpen])

  return (
    <>
      <header className="pn-mobile-header">
        <div className="pn-mobile-header-inner">
          <button
            type="button"
            aria-label="Menüyü aç"
            onClick={() => setMobileNavOpen(true)}
            className="pn-mobile-menu-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <AdminBrandMark size="compact" />
          <span className="pn-mobile-header-title">{titleFor(pathname)}</span>
          <button
            type="button"
            aria-label="Komut paleti aç"
            onClick={openCommandPalette}
            className="pn-topbar-search-narrow"
          >
            <IconSearch size={14} />
          </button>
        </div>
      </header>
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} pendingOrders={pendingOrders} />
    </>
  )
}
