'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ADMIN_NAV_GROUPS, isAdminNavActive } from '@/config/admin-nav'
import { NavIcon } from './nav-icons'
import { IconSearch } from '../ui/Icon'
import { useCommandPalette } from '../command/CommandProvider'
import { LiveVisitors } from './LiveVisitors'
import { ThemeSwitcher } from './ThemeSwitcher'
import { ProfileCard } from './ProfileCard'
import { AdminBrandMark } from './AdminBrandMark'

export function Sidebar({ pendingOrders }: { pendingOrders?: number }) {
  const pathname = usePathname()
  const { open: openCommandPalette } = useCommandPalette()

  return (
    <aside className="pn-sidebar" aria-label="Yönetim menüsü">
      <Link href="/admin" className="pn-brand">
        <AdminBrandMark />
        <span className="pn-brand-copy">
          <span className="pn-brand-name">Dr. Şenol</span>
          <span className="pn-brand-stat">
            <i className="pn-ldot" />
            Bağlı · <LiveVisitors variant="stat" />
          </span>
        </span>
      </Link>

      <button
        type="button"
        className="pn-ksearch"
        onClick={openCommandPalette}
        title="Komut paleti aç (⌘K)"
      >
        <IconSearch size={14} />
        <span>Sayfa veya kayıt ara</span>
        <span className="pn-kbd">⌘K</span>
      </button>

      <div className="pn-sidebar-scroll">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.id} className="pn-nav-group">
            <p className="pn-nav-section" lang={group.label === 'Site' ? 'en' : undefined}>{group.label}</p>
            {group.items.map((item) => {
              const active = isAdminNavActive(pathname, item)
              const badge = item.href === '/admin/siparisler' && pendingOrders ? pendingOrders : 0
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={['pn-nav-item', active && 'is-active'].filter(Boolean).join(' ')}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="pn-nav-icon" aria-hidden><NavIcon href={item.href} /></span>
                  <span className="pn-nav-label">{item.label}</span>
                  {badge > 0 && <span className="pn-nav-badge">{badge > 99 ? '99+' : badge}</span>}
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      <div className="pn-sidebar-foot">
        <ThemeSwitcher />
        <ProfileCard />
      </div>
    </aside>
  )
}
