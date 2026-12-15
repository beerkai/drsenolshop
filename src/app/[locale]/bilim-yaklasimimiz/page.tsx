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
  return withCanonical('/bilim-yaklasimimiz', {
  title: 'Bilim Yaklaşımımız',
  description: 'Yayımlanan analiz raporları ve bal analizinde sık bakılan değerler hakkında genel bilgi.',
})
}

export default function BilimYaklasimimizPage() {
  hideHoneyRouteOnGoldylium()
  return (
    <StaticPageLayout
      eyebrow="Marka · Bilim Yaklaşımımız"
      title="Doğanın titizliği,"
      titleAccent="bilimin gözüyle."
      intro="Yayımladığımız analiz raporları ve bal analizinde sık bakılan değerler."
      breadcrumbs={[{ label: 'Bilim Yaklaşımımız' }]}
    >
      <Eyebrow>Analiz raporlarımız</Eyebrow>
      <H2>Akredite laboratuvar raporları</H2>
      <P>
        Yayımladığımız raporlar, TÜRKAK akreditasyonlu (AB-0876-T) Nanolab Akademi Özel Gıda
        Kontrol Laboratuvarı tarafından 10.06.2021 tarihinde çiçek, kestane ve çam balı
        numuneleri için hazırlanmıştır. Her rapor yalnızca analiz edilen numune için geçerlidir.
      </P>

      <H2>Bal analizinde sık bakılan değerler</H2>
      <P>
        Aşağıdaki liste genel bilgi amaçlıdır; bu parametrelerin tamamı yayımladığımız
        raporlarda yer almaz.
      </P>
      <List
        items={[
          'HMF (hidroksimetilfurfural) — ısıl işlem veya uzun beklemenin göstergesi; mevzuatta üst sınır tanımlıdır',
          'Prolin — balın olgunluğuna dair bir gösterge',
          'Diastaz (amilaz) aktivitesi — bir enzim göstergesi; ısı ve bekleme ile düşebilir',
          'Nem — saklama ve fermentasyon riskiyle ilişkilidir',
          'Şeker profili ve C4 — ilave şeker / şurup karışımının tespitinde kullanılır',
          'Polen analizi — botanik kaynağın belirlenmesinde kullanılır',
        ]}
      />

      <InfoBox title="Yayımlanan raporlardaki parametreler">
        Şeker · Enerji · Karbonhidrat · Yağ · Doymuş yağ asitleri · Diyet lifi · Tuz · Protein ·
        Rutubet · Kül
      </InfoBox>

      <Eyebrow>Şeffaflık</Eyebrow>
      <H2>Yayımlanan raporlar</H2>
      <P>
        Laboratuvar belgeleri{' '}
        <Link href="/analizler" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          analizler
        </Link>
        {' '}sayfasında PDF olarak yer alır.
      </P>

      <Quote>Raporu okuyun, kararı kendiniz verin.</Quote>
    </StaticPageLayout>
  )
}
