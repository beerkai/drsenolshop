import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { withCanonical } from '@/lib/seo'
import StaticPageLayout from '@/components/StaticPageLayout'
import MirasJournalSection from '@/components/miras/MirasJournalSection'
import { P, H2, Eyebrow, Quote, InfoBox } from '@/components/StaticContent'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { hideHoneyRouteOnGoldylium } from '@/lib/goldylium-honey-routes'

export const dynamic = 'force-static'

export async function generateMetadata(): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return { title: 'Sayfa bulunamadı', robots: { index: false, follow: false } }
  }
  return withCanonical('/hikaye', {
  title: 'Hikâyemiz',
  description:
    "1985'ten bu yana Saitabat Köyü'nde üç kuşaktır süren, bilimle buluşan arıcılık.",
})
}

export default function HikayemizPage() {
  hideHoneyRouteOnGoldylium()
  return (
    <StaticPageLayout
      eyebrow="Marka · Hikâyemiz"
      title="Bir köy, bir laboratuvar,"
      titleAccent="kırk yıl."
      intro="Saitabat Köyü'nde 1985'te başlayan bir hikâye. Üç kuşak boyunca süren bir tutku."
      breadcrumbs={[{ label: 'Hikâyemiz' }]}
      below={<MirasJournalSection />}
    >
      <Eyebrow>1985 — Başlangıç</Eyebrow>
      <H2>Uludağ&apos;ın eteklerinde bir köy</H2>
      <P>
        Saitabat, Uludağ&apos;ın 1.100 metre rakımlı flora kuşağında, kestane, ıhlamur ve çamın
        aynı yamaçta buluştuğu bir mikro-iklim. 1985&apos;ten bu yana Dr. Şenol burada arıcılığı
        bir zanaat ve bir bilim olarak ele alıyor: kovanı dinlemek, hasadı not etmek, balı
        özenle kavanoza almak.
      </P>
      <P>
        Babasından devralınan köy bilgisi, üniversitedeki laboratuvar disipliniyle birleşince
        ortaya, kayıt tutan bir arıcılık anlayışı çıkıyor.
      </P>

      <Quote>Saitabat&apos;tan kavanoza: hikâyesi bilinen bal.</Quote>

      <Eyebrow>Bugün — Şeffaflık</Eyebrow>
      <H2>Raporları paylaşıyoruz</H2>
      <P>
        Ballarımızı cam kavanoza alıyoruz. Kristalleşme balın doğal bir özelliğidir; ürünün
        bozulduğu anlamına gelmez.
      </P>
      <P>
        Elimizdeki akredite laboratuvar raporlarını (Nanolab Akademi, TÜRKAK AB-0876-T; çiçek,
        kestane ve çam balı; 2021) PDF olarak yayımlıyoruz. Bunlar besin değeri raporlarıdır.
        Yayımlanan belgeler{' '}
        <Link href="/analizler" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          analizler
        </Link>
        {' '}sayfasında, yöntem{' '}
        <Link href="/bilim-yaklasimimiz" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          bilim yaklaşımımız
        </Link>
        {' '}sayfasındadır.
      </P>

      <InfoBox title="Rakamlarla Dr. Şenol">
        1985&apos;ten bu yana · 1.100 m rakım · Saitabat Köyü, Uludağ · 3 yayımlanmış analiz raporu
      </InfoBox>

      <Eyebrow>Koleksiyon</Eyebrow>
      <H2>Bal, apiterapi, bakım</H2>
      <P>
        Ürünlerimiz Saitabat&apos;ın mevsimlik hasatlarından gelir: karakovan çam, ham kestane ve
        ıhlamur, yaban çiçeği ve lavanta. Aynı flora, propolis, polen ve arı sütü hatlarını kapsar.
      </P>
      <P>
        Coğrafyanın kendisi için{' '}
        <Link href="/saitabat-koyu" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          Saitabat Köyü
        </Link>
        {' '}sayfasına geçebilir; güncel ürünler için koleksiyonu açabilirsiniz.
      </P>
    </StaticPageLayout>
  )
}
