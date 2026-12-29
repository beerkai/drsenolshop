'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Breadcrumb, type Crumb } from './Breadcrumb'
import { Clock } from './Clock'
import { AutoLiveDot } from '../ui/LiveDot'
import { UserMenu } from './UserMenu'
import { IconSearch } from '../ui/Icon'
import { useCommandPalette } from '../command/CommandProvider'
import { MobileNav } from './MobileNav'
import { LiveVisitors } from './LiveVisitors'

interface Props {
  email: string
  fullName: string | null
  role: string
  pendingOrders?: number
}

const PATH_LABELS: Record<string, string> = {
  admin: 'Admin',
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
  giris: 'Giriş',
}

function buildCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0 || segments[0] !== 'admin') return []

  const crumbs: Crumb[] = [{ label: 'DRŞ', href: '/admin' }]
  let acc = ''
  for (let i = 0; i < segments.length; i++) {
    acc += '/' + segments[i]
    const isLast = i === segments.length - 1
    const label =
      segments[i] === 'raporlar' && segments[i - 1] === 'defter'
        ? 'Defter raporları'
        : (PATH_LABELS[segments[i]] ?? segments[i].toLocaleUpperCase('tr-TR'))
    crumbs.push({ label, href: isLast ? undefined : acc })
  }
  return crumbs
}

export function TopBar({ email, fullName, role, pendingOrders }: Props) {
  const pathname = usePathname()
  const crumbs = buildCrumbs(pathname)
  const { open: openCommandPalette } = useCommandPalette()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    const open = () => setMobileNavOpen(true)
    window.addEventListener('pn-open-mobile-nav', open)
    return () => window.removeEventListener('pn-open-mobile-nav', open)
  }, [])

  return (
    <>
      <header className="pn-topbar">
        <div
          className="pn-topbar-inner"
          style={{
            maxWidth: '100%',
            margin: '0',
            padding: '0 clamp(12px, 2vw, 24px)',
            gap: '14px',
          }}
        >
          <button
            type="button"
            aria-label="Menüyü aç"
            onClick={() => setMobileNavOpen(true)}
            className="pn-mobile-menu-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="3" y1="6"  x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <Breadcrumb items={crumbs} />
          </div>

          <button
            type="button"
            aria-label="Komut paleti aç"
            onClick={openCommandPalette}
            className="pn-topbar-search-wide"
            title="Komut paleti aç (⌘K)"
          >
            <IconSearch size={14} />
            <span className="pn-topbar-search-placeholder">Sayfa, eylem veya filtre ara…</span>
            <span className="pn-kbd">⌘K</span>
          </button>

          <button
            type="button"
            aria-label="Komut paleti aç"
            onClick={openCommandPalette}
            className="pn-topbar-search-narrow"
            title="Komut paleti aç (⌘K)"
          >
            <IconSearch size={14} />
          </button>

          <div className="pn-topbar-mobile-meta" aria-label="Canlı durum">
            <AutoLiveDot showLabel={false} />
            <LiveVisitors />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="pn-topbar-desktop-info">
              <AutoLiveDot />
              <span className="pn-topbar-sep" aria-hidden />
              <LiveVisitors />
              <span className="pn-topbar-sep" aria-hidden />
              <Clock />
              <span className="pn-topbar-sep" aria-hidden />
            </div>
            <UserMenu email={email} fullName={fullName} role={role} />
          </div>
        </div>
      </header>

      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} pendingOrders={pendingOrders} />
    </>
  )
}