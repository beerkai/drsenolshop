import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import { Link } from '@/i18n/navigation'
import { P, H2, Eyebrow, List, InfoBox } from '@/components/StaticContent'
import LegalDraftNotice from '@/components/LegalDraftNotice'
import CookiePreferencesButton from '@/components/CookiePreferencesButton'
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
      <LegalDraftNotice>
        Pazarlama (Meta reklam ölçümü) bölümleri 21 Aralık 2026 tarihli taslaktır; yayına alınmadan önce
        onaylanmalıdır. Onaya kadar pazarlama ölçümü kapalıdır.
      </LegalDraftNotice>

      <Eyebrow>Çerez Nedir</Eyebrow>
      <H2>Tarayıcınıza yerleştirilen küçük dosyalar</H2>
      <P>
        Çerezler (cookies), bir web sitesini ziyaret ettiğinizde tarayıcınız tarafından cihazınıza kaydedilen küçük metin dosyalarıdır.
        Sitemizin doğru çalışması, oturumunuzun korunması ve kullanım deneyiminizin iyileştirilmesi için çerezlerden ve benzeri
        tarayıcı depolarından yararlanırız.
      </P>

      <Eyebrow>Türleri</Eyebrow>
      <H2>Hangi çerezleri kullanıyoruz</H2>

      <H2>Zorunlu çerezler</H2>
      <P>
        Sitenin temel işlevleri için gereklidir; devre dışı bırakılamazlar.
      </P>
      <List
        items={[
          'ds_consent (birinci taraf çerez, 6 ay): çerez tercihiniz ve karar zamanı. Pazarlamaya izin verdiyseniz rastgele bir izin kaydı kimliği de içerir; ad, e-posta veya telefon içermez.',
          'ds_consent_resync_failed (oturum deposu): izin kaydı sunucuya yazılamadıysa aynı oturumda tekrar denenmemesi için karar zamanı.',
          'Oturum çerezleri (yalnız giriş yaptıysanız): kimlik doğrulama.',
          'Sepet içeriği (tarayıcı deposu, drsenol-cart): sepetinizdeki ürünler.',
          'ds-visit (tarayıcı deposu): rastgele ziyaret kimliği; yalnız sitedeki anlık ziyaretçi sayısı için kullanılır, üçüncü tarafla paylaşılmaz.',
          "Güvenlik ve sahteciliği önleme token'ları",
        ]}
      />

      <H2>Analiz</H2>
      <P>
        Sitenin nasıl kullanıldığını anlamamıza yardımcı olur. Yalnızca izin verirseniz çalışır. Çerez kullanmayan
        Plausible Analytics ile trafik anonim özetlenir.
      </P>
      <List
        items={[
          'Sayfa ziyaret istatistikleri (anonim)',
          'Site içi tıklama ve sepet adımı sayımları (sipariş numarası veya kişisel veri içermez)',
        ]}
      />

      <H2>Pazarlama (Meta reklam ölçümü)</H2>
      <P>
        Varsayılan olarak <strong>kapalıdır</strong>. Analiz izni pazarlama izni sayılmaz. Yalnızca “Tümünü kabul et”
        veya tercih panelinde “Pazarlama” seçeneğini açarsanız çalışır. Amaç, Instagram/Facebook reklamlarımızın kaç
        ziyaret ve satışa dönüştüğünü ölçmektir.
      </P>
      <List
        items={[
          'Meta Pixel (connect.facebook.net): sayfa görüntüleme, ürün görüntüleme ve sepete ekleme olayları; ürün/varyant kimliği, adet, indirimli birim fiyat ve para birimi (TRY).',
          '_fbp (Meta, 90 gün): tarayıcı kimliği. _fbc (Meta, 90 gün): reklam tıklamasıyla geldiyseniz tıklama kimliği.',
          'Sunucudan Meta’ya (Conversions API): ödeme adımına geçiş ve ödemesi doğrulanmış satın alma; ürün kimlikleri, adetler, tahsil edilen tutar (TL), olay kimliği, IP adresi, tarayıcı bilgisi, _fbp/_fbc.',
          'ds_meta_ic (oturum deposu, sekme kapanınca silinir): aynı sepet için ödeme adımı olayının iki kez gönderilmemesi için sepet özeti; kişisel veri içermez.',
          'Meta’ya ad, e-posta, telefon, adres, kart bilgisi veya sipariş numarası gönderilmez. Ödeme, sipariş takibi ve hesap sayfalarında Meta Pixel hiç yüklenmez.',
          'Sayfa adresinden yalnız reklam parametreleri (utm_*, fbclid) kalır; diğer sorgu parametreleri gönderilmez.',
        ]}
      />
      <P>
        Meta verileri ABD dahil yurt dışındaki sunucularında işler. Bu aktarım, pazarlama çerezlerine verdiğiniz
        açık rızaya ve KVKK m.9’da öngörülen uygun güvencelere dayanır. Ayrıntılar{' '}
        <Link href="/kvkk-aydinlatma" style={{ color: 'var(--color-honey-amber-text)' }}>KVKK Aydınlatma Metni</Link>’nde.
      </P>

      <H2>Saklama süreleri</H2>
      <List
        items={[
          'Çerez tercihi (ds_consent): 6 ay; süre dolunca yeniden sorulur.',
          'İzin kayıtları (rastgele kimlik, tercih, tarih — kişisel veri içermez): ispat amacıyla son karardan itibaren 3 yıl.',
          'Satın alma ölçümü eşleştirme verisi (IP, tarayıcı, _fbp/_fbc): Meta’ya gönderildikten hemen sonra; ödeme tamamlanmazsa en geç 7 gün içinde silinir.',
          'Satın alma ölçüm kaydı (olay kimliği, durum, tutar): 25 ay.',
          'Meta’ya ulaşan veriler Meta’nın kendi saklama politikasına tabidir.',
        ]}
      />

      <Eyebrow>Tercih Yönetimi</Eyebrow>
      <H2>İzninizi nasıl değiştirir veya geri çekersiniz</H2>
      <P>
        Kabul etmek, reddetmek ve izni geri çekmek aynı kolaylıktadır: her sayfanın altındaki “Çerez tercihleri”
        bağlantısı veya aşağıdaki düğme tercih panelini açar. Pazarlamayı kapatıp kaydettiğinizde o andan sonra
        Meta’ya hiçbir olay gönderilmez, _fbp/_fbc çerezleri silinir; önceki gezintiniz sonradan gönderilmez.
        Verdiğiniz bir siparişin ödemesi geri çekmeden sonra tamamlanırsa satın alma bilgisi de gönderilmez.
      </P>
      <div style={{ margin: '8px 0 24px' }}>
        <CookiePreferencesButton />
      </div>
      <P>
        Tarayıcınızın ayarlarından da çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezleri engellerseniz
        sitenin bazı bölümleri çalışmayabilir.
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
