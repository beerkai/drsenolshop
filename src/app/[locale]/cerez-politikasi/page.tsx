import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import { P, H2, Eyebrow, List, InfoBox } from '@/components/StaticContent'
import { LEGAL_LAST_UPDATED, getLegalCompany } from '@/lib/legal-info'
import { withCanonical } from '@/lib/seo'

export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/cerez-politikasi', {
  title: 'Çerez Politikası',
  description: 'Sitemizde kullanılan çerezler, türleri ve tercih yönetimi.',
})

export default function CerezPolitikasiPage() {
  const co = getLegalCompany()
  return (
    <StaticPageLayout
      eyebrow="Yasal · Çerezler"
      title="Çerez"
      titleAccent="politikası"
      intro={`Sitemizde kullanılan çerez türleri, amaçları ve tercih yönetimi. Son güncelleme: ${LEGAL_LAST_UPDATED}.`}
      breadcrumbs={[{ label: 'Çerez Politikası' }]}
    >
      <Eyebrow>Çerez Nedir</Eyebrow>
      <H2>Tarayıcınıza yerleştirilen küçük dosyalar</H2>
      <P>
        Çerezler (cookies), bir web sitesini ziyaret ettiğinizde tarayıcınız tarafından cihazınıza kaydedilen küçük metin dosyalarıdır.
        Sitemizin doğru çalışması, oturumunuzun korunması ve kullanım deneyiminizin iyileştirilmesi için çerezlerden yararlanırız.
      </P>

      <Eyebrow>Türleri</Eyebrow>
      <H2>Hangi çerezleri kullanıyoruz</H2>

      <H2>Zorunlu çerezler</H2>
      <P>
        Sitenin temel işlevleri için gereklidir; devre dışı bırakılamazlar. Oturum, sepet ve güvenlik için kullanılır.
      </P>
      <List
        items={[
          'Oturum yönetimi (kimlik doğrulama çerezleri)',
          'Sepet içeriği (tarayıcı deposu — çerez değil, benzer amaç)',
          'Güvenlik ve sahteciliği önleme token&apos;ları',
        ]}
      />

      <H2>Performans / analitik çerezler</H2>
      <P>
        Sitenin nasıl kullanıldığını anlamamıza yardımcı olur. Yalnızca açık rızanız ile aktif edilir.
        Çerez kullanmayan Plausible Analytics etkinse trafik anonim özetlenir.
      </P>
      <List
        items={[
          'Sayfa ziyaret istatistikleri (anonim)',
          'Yavaş yüklenen sayfaların tespiti',
        ]}
      />

      <H2>Pazarlama çerezleri</H2>
      <P>
        Şu anda üçüncü taraf reklam veya yeniden pazarlama çerezi kullanmıyoruz. Bu durum değişirse
        politika güncellenir ve sizden yeniden rıza istenir.
      </P>

      <Eyebrow>Tercih Yönetimi</Eyebrow>
      <H2>Çerezleri nasıl yönetebilirsiniz</H2>
      <P>
        Tarayıcınızın ayarlarından çerezleri reddedebilir, mevcut çerezleri silebilir veya bir çerez yerleştirildiğinde uyarı almayı seçebilirsiniz.
        Ancak zorunlu çerezleri reddederseniz sitenin bazı bölümleri çalışmayabilir.
      </P>
      <List
        items={[
          'Chrome: Ayarlar → Gizlilik ve güvenlik → Çerezler',
          'Safari: Tercihler → Gizlilik → Çerezleri ve site verilerini yönet',
          'Firefox: Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri',
        ]}
      />

      <InfoBox title="Sorularınız için">
        <a href={`mailto:${co.email}`} style={{ color: 'var(--color-honey-amber-text)' }} lang="en">{co.email}</a>
      </InfoBox>
    </StaticPageLayout>
  )
}
