import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { withCanonical } from '@/lib/seo'
import StaticPageLayout from '@/components/StaticPageLayout'
import { P, H2, Eyebrow, List, InfoBox } from '@/components/StaticContent'
import { SITE_EMAILS, mailto } from '@/lib/site-contact'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { hideHoneyRouteOnGoldylium } from '@/lib/goldylium-honey-routes'

export const dynamic = 'force-static'

export async function generateMetadata(): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return { title: 'Sayfa bulunamadı', robots: { index: false, follow: false } }
  }
  return withCanonical('/basinda-biz', {
  title: 'Basında Biz',
  description: 'Basın ve iş birliği iletişimi.',
})
}

export default function BasindaBizPage() {
  hideHoneyRouteOnGoldylium()
  return (
    <StaticPageLayout
      eyebrow="Marka · Basında Biz"
      title="Medya ve"
      titleAccent="iş birliği."
      intro="Saitabat arıcılığı, analiz raporları ve hasatlarımız hakkında röportaj, görsel ve bilgi talepleri."
      breadcrumbs={[{ label: 'Basında Biz' }]}
    >
      <Eyebrow>İletişim</Eyebrow>
      <H2>Basın ve içerik talebi</H2>
      <P>
        Marka hikâyesi, hasat görselleri, analiz raporları veya ürün bilgisi için aşağıdaki
        adrese yazın. Konuya yayının adı, teslim tarihi ve ihtiyaç duyduğunuz malzemeyi eklemeniz
        yanıtı hızlandırır.
      </P>
      <List
        items={[
          'Kısa marka özeti ve kurucu notu',
          'Saitabat konum ve flora bilgisi',
          'Yayımlanan analiz raporları',
          'Yüksek çözünürlüklü ürün ve hasat görselleri (müsaade üzerine)',
        ]}
      />

      <InfoBox title="Basın hattı">
        <a href={mailto(SITE_EMAILS.hello)} style={{ color: 'var(--color-honey-amber)' }} lang="en">
          {SITE_EMAILS.hello}
        </a>
        <br />
        Konu satırına &quot;Basın&quot; yazmanız yeterlidir.
      </InfoBox>

      <P>
        Marka anlatısı için{' '}
        <Link href="/hikaye" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          hikâyemiz
        </Link>
        , yöntem için{' '}
        <Link href="/bilim-yaklasimimiz" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
          bilim yaklaşımımız
        </Link>
        {' '}sayfalarını kullanabilirsiniz.
      </P>
    </StaticPageLayout>
  )
}
