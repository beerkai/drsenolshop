'use client'

import { Link } from '@/i18n/navigation'

export default function GoldyliumSubnav() {
  return (
    <div className="goldylium-subnav" aria-label="Hızlı bağlantılar">
      <Link href="/koleksiyon">◇ Parfümler</Link>
      <Link href="/iletisim">İletişim</Link>
    </div>
  )
}