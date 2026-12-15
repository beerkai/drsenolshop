import { Link } from '@/i18n/navigation'

export default function GoldyliumFooter() {
  return (
    <footer className="goldylium-footer">
      <span lang="en">GOLDYLIUM</span>
      <Link href="/koleksiyon">Parfümler</Link>
      <Link href="/iletisim">İletişim</Link>
      <Link href="/gizlilik-politikasi">Gizlilik</Link>
      <Link href="/kvkk-aydinlatma">KVKK</Link>
      <Link href="/cerez-politikasi">Çerez</Link>
      <Link href="/mesafeli-satis-sozlesmesi">Mesafeli satış</Link>
      <Link href="/iade-degisim">İade</Link>
      <Link href="/kargo-teslimat">Kargo</Link>
      <Link href="/">Başa dön ↑</Link>
    </footer>
  )
}