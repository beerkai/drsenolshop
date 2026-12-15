import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { withCanonical } from '@/lib/seo'
import StaticPageLayout from '@/components/StaticPageLayout'
import { P, H2, Eyebrow, Quote, InfoBox, List } from '@/components/StaticContent'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { hideHoneyRouteOnGoldylium } from '@/lib/goldylium-honey-routes'

export const dynamic = 'force-static'

export async function generateMetadata(): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return { title: 'Sayfa bulunamadı', robots: { index: false, follow: false } }
  }
  return withCanonical('/saitabat-koyu', {
  title: 'Saitabat Köyü',
  description:
    "Uludağ eteklerinde 1.100 metre rakımda, bitki örtüsünün balın karakterini belirlediği mikro-iklim.",
})
}

export default function SaitabatKoyuPage() {
  hideHoneyRouteOnGoldylium()
  return (
    <StaticPageLayout
      eyebrow="Marka · Saitabat Köyü"
      title="Uludağ'ın saklı"
      titleAccent="hazinesi."
      intro="Bursa'nın Kestel ilçesinde, 1.100 metre rakımda, kestane ve çamın aynı yamaçta buluştuğu bir mikro-iklim."
      breadcrumbs={[{ label: 'Saitabat Köyü' }]}
    >
      <Eyebrow>Coğrafya</Eyebrow>
      <H2>Mikro-iklimin önemi</H2>
      <P>
        Saitabat Köyü, Uludağ&apos;ın güney yamaçlarında 1.100 metre rakımdadır. Bu yükseklik,
        gece-gündüz sıcaklık farkı ve nem dengesi; balın aromasını ve
        kristalleşme hızını etkileyebilir. Kovanlar, orman ve dağ çayırının kesiştiği
        hatlara yerleştirilir.
      </P>
      <P>
        Hasat notlarımızda konum GPS 40.1683° N, 29.2155° E olarak kaydedilir.
      </P>

      <Eyebrow>Bitki Örtüsü</Eyebrow>
      <H2>Bölgenin bitki örtüsü</H2>
      <P>
        Saitabat&apos;ın bitki örtüsü, balın karakterini yazan asıl kaynaktır. Aynı yamaçta
        kestane ve ıhlamur, biraz yukarıda çam ormanı, açıklıklarda kekik ve yaban çiçeği
        bulunur. Mevsim hangi kaynağı açarsa, o hasadın adı ve aroması değişir.
      </P>

      <List
        items={[
          'Kestane — koyu gövde, tannik aroma; Saitabat kestane balının ana kaynağı',
          'Ihlamur — erken yaz çiçeklenmesi, açık renk ve çiçeksi uç',
          'Çam ormanları — karakovan çam balı için salgı kaynağı',
          'Yabani kekik ve dağ çiçekleri — aromatik çeşitlilik',
          'Lavanta ve yaban çiçeği kuşakları — açık renkli, aromatik ballar',
        ]}
      />

      <Quote>Coğrafya, balın karakteridir.</Quote>

      <InfoBox title="Kovan Konumu">
        Konum: Saitabat Köyü, Kestel / Bursa
        <br />
        Rakım: 1.100 m · Uludağ flora kuşağı
        <br />
        GPS: 40.1683° N, 29.2155° E
        <br />
        Arıcılık: 1985&apos;ten bu yana
      </InfoBox>

      <P>
        Bu topraklardan çıkan balları{' '}
        <Link href="/koleksiyon" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          koleksiyonda
        </Link>
        ; yayımlanan laboratuvar raporlarını{' '}
        <Link href="/analizler" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          analiz raporlarında
        </Link>
        {' '}inceleyebilirsiniz.
      </P>
    </StaticPageLayout>
  )
}
