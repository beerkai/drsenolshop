import { Link } from '@/i18n/navigation'

export default function GoldyliumFooter() {
  return (
    <footer className="goldylium-footer">
      <span lang="en">GOLDYLIUM</span>
      <Link href="/koleksiyon">Parfümler</Link>
      <Link href="/iletisim">İletişim</Link>
      <Link href="/gizlilik-politikasi">Gizlilik</Link>
      <Link href="/">Başa dön ↑</Link>
    </footer>
  )
}