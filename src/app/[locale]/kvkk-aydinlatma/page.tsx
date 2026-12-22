import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import LegalCompanyCard from '@/components/LegalCompanyCard'
import LegalDraftNotice from '@/components/LegalDraftNotice'
import CookiePreferencesButton from '@/components/CookiePreferencesButton'
import { P, H2, Eyebrow, List, InfoBox } from '@/components/StaticContent'
import { getLegalCompany, LEGAL_LAST_UPDATED } from '@/lib/legal-info'
import { withCanonical } from '@/lib/seo'

export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/kvkk-aydinlatma', {
  title: 'KVKK Aydınlatma Metni',
  description:
    '6698 sayılı KVKK kapsamında kişisel verilerin işlenmesi, aktarımı ve ilgili kişi hakları.',
})

export default function KvkkAydinlatmaPage() {
  const co = getLegalCompany()
  return (
    <StaticPageLayout
      eyebrow="Yasal · KVKK"
      title="Kişisel Verilerin"
      titleAccent="Korunması"
      intro={`6698 sayılı Kanun (KVKK) kapsamında veri sorumlusu olarak kişisel verilerinizi nasıl işlediğimizi açıklıyoruz. Son güncelleme: ${LEGAL_LAST_UPDATED}.`}
      breadcrumbs={[{ label: 'KVKK Aydınlatma Metni' }]}
    >
      <LegalDraftNotice>
        “Reklam ölçümü (Meta)” bölümleri 21 Aralık 2026 tarihli taslaktır; yayına alınmadan önce onaylanmalıdır.
        Onaya kadar Meta ölçümü kapalıdır.
      </LegalDraftNotice>

      <Eyebrow>Veri Sorumlusu</Eyebrow>
      <H2>Kim olduğumuz</H2>
      <P>
        6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) uyarınca veri sorumlusu sıfatıyla{' '}
        <strong style={{ color: 'var(--color-on-surface)' }}>{co.legal_name}</strong> (&ldquo;Şirket&rdquo; / &ldquo;{co.trade_name}&rdquo;) hareket etmektedir.
        Aşağıda kişisel verilerinizin hangi amaçlarla işlendiği, kimlerle paylaşılabileceği ve KVKK kapsamındaki haklarınız açıklanmıştır.
      </P>

      <LegalCompanyCard title="Veri Sorumlusu" />

      <Eyebrow>İşlenen Veriler</Eyebrow>
      <H2>Hangi verilerinizi topluyoruz</H2>
      <P>
        Sitemizi kullandığınızda, sipariş verdiğinizde veya hesap oluşturduğunuzda aşağıdaki veri kategorilerini işleyebiliriz:
      </P>
      <List
        items={[
          'Kimlik bilgileri: ad, soyad',
          'İletişim bilgileri: e-posta adresi, telefon numarası, teslimat ve fatura adresi',
          'Müşteri işlem bilgileri: sipariş geçmişi, fatura/irsaliye bilgileri, talep ve şikayet kayıtları',
          'Hesap bilgileri: kullanıcı adı, şifrelenmiş parola, oturum çerezleri',
          'İşlem güvenliği: IP adresi, log kayıtları, tarayıcı bilgisi',
          'Pazarlama izinleri: bülten aboneliği, kampanya tercih bilgileri (yalnızca açık rıza ile)',
          'Reklam ölçümü verileri (yalnızca pazarlama çerezlerine açık rıza ile): IP adresi, tarayıcı bilgisi, Meta çerez kimlikleri (_fbp/_fbc), görüntülenen/sepete eklenen/satın alınan ürün kimlikleri, adet ve tutar',
        ]}
      />

      <Eyebrow>İşleme Amaçları</Eyebrow>
      <H2>Verilerinizi neden işliyoruz</H2>
      <List
        items={[
          'Sipariş oluşturma, ödeme alma, fatura düzenleme ve kargo süreçlerinin yürütülmesi',
          'Müşteri ilişkileri yönetimi, talep ve şikayetlerin değerlendirilmesi',
          'Hesap güvenliği, dolandırıcılığın önlenmesi ve hukuki yükümlülüklerin yerine getirilmesi',
          'Vergi mevzuatı, e-ticaret ve tüketici hukuku gereği saklama yükümlülükleri',
          'Açık rıza vermeniz halinde tanıtım, kampanya bildirimi ve pazarlama iletişimi',
          'Açık rıza vermeniz halinde Instagram/Facebook reklamlarımızın ziyaret ve satışa dönüşümünün ölçülmesi',
        ]}
      />

      <Eyebrow>Hukuki Sebep</Eyebrow>
      <H2>Hangi temele dayanıyoruz</H2>
      <P>
        Kişisel verileriniz KVKK m.5/2 kapsamında <em>sözleşmenin kurulması veya ifası</em>, <em>hukuki yükümlülüğün
        yerine getirilmesi</em>, <em>meşru menfaat</em> ve gerektiği hallerde <em>açık rıza</em> hukuki sebeplerine
        dayanılarak işlenir.
      </P>

      <Eyebrow>Veri Aktarımı</Eyebrow>
      <H2>Kimlerle paylaşıyoruz</H2>
      <P>
        Verileriniz aşağıda sayılan üçüncü kişilerle, yalnızca hizmetin gerektirdiği ölçüde ve KVKK&apos;ya uygun
        olarak paylaşılır:
      </P>
      <List
        items={[
          'Kargo şirketleri (teslimat için ad, adres, telefon)',
          'Ödeme/sanal POS sağlayıcıları (kart bilgileriniz tarafımızda saklanmaz, doğrudan ödeme kuruluşuna iletilir)',
          'E-posta gönderim altyapısı sağlayıcısı (sipariş bildirimi, parola sıfırlama)',
          'Barındırma (hosting), veritabanı ve bulut sağlayıcıları',
          'Yalnızca pazarlama çerezlerine açık rıza verdiyseniz: Meta Platforms Ireland Ltd. ve Meta Platforms, Inc. (reklam ölçümü)',
          'Yasal yükümlülük halinde yetkili kamu kurumları',
        ]}
      />

      <Eyebrow>Reklam Ölçümü (Meta)</Eyebrow>
      <H2>Meta’ya hangi veriler, ne zaman aktarılır</H2>
      <P>
        Çerez bandında pazarlamaya izin vermezseniz Meta’ya hiçbir veri aktarılmaz; Meta Pixel yüklenmez, reklam
        çerezi yazılmaz, sunucumuzdan da gönderim yapılmaz. İzin verirseniz:
      </P>
      <List
        items={[
          'Tarayıcınızdan (Meta Pixel): sayfa görüntüleme, ürün görüntüleme ve sepete ekleme olayları; ürün/varyant kimliği, adet, indirimli fiyat (TL), temizlenmiş sayfa adresi, IP adresi, tarayıcı bilgisi ve _fbp/_fbc çerezleri.',
          'Sunucumuzdan (Meta Conversions API): ödeme adımına geçiş ve ödemesi ödeme kuruluşunca doğrulanmış satın alma; olay kimliği, ürün kimlikleri, adetler, tahsil edilen toplam tutar (TL; KDV ve kargo dahil, indirimler düşülmüş), IP adresi, tarayıcı bilgisi ve _fbp/_fbc.',
          'Ad, soyad, e-posta, telefon, adres, kart bilgisi ve sipariş numarası Meta’ya aktarılmaz. Ödeme, sipariş ve hesap sayfalarında Meta Pixel çalışmaz.',
          'Sunucu, gönderimden önce izninizin geçerli olduğunu kendi izin kaydından doğrular; doğrulanamazsa gönderim yapılmaz.',
        ]}
      />
      <H2>Hukuki sebep ve yurt dışına aktarım</H2>
      <P>
        Bu işleme KVKK m.5/1 uyarınca <em>açık rızanıza</em> dayanır. Meta verileri ABD dahil yurt dışındaki
        sunucularında işler; aktarım KVKK m.9 kapsamında açık rızanız ve Kurul’ca ilan edilen uygun güvenceler
        (standart sözleşme) çerçevesinde yapılır.
      </P>
      <H2>İzninizi geri çekme</H2>
      <P>
        Her sayfanın altındaki “Çerez tercihleri” bağlantısından veya aşağıdaki düğmeden pazarlamayı kapatabilirsiniz.
        Geri çekme, o andan sonraki aktarımları durdurur ve Meta çerezlerini tarayıcınızdan siler; önceki gezintiniz
        sonradan gönderilmez.
      </P>
      <div style={{ margin: '8px 0 24px' }}>
        <CookiePreferencesButton />
      </div>

      <Eyebrow>Saklama Süresi</Eyebrow>
      <H2>Ne kadar süre saklıyoruz</H2>
      <P>
        Sipariş ve fatura kayıtları Vergi Usul Kanunu ile Türk Ticaret Kanunu uyarınca{' '}
        <strong style={{ color: 'var(--color-on-surface)' }}>10 yıl</strong> saklanır. Hesap verileriniz, hesabınızı
        silmediğiniz sürece üyeliğiniz boyunca tutulur. Pazarlama izinleri izninizi geri çekene kadar geçerlidir.
      </P>
      <List
        items={[
          'Çerez tercihi: 6 ay (süre dolunca yeniden sorulur). İzin kayıtları (rastgele kimlik, tercih, tarih): ispat amacıyla 3 yıl.',
          'Reklam ölçümü eşleştirme verisi (IP, tarayıcı, _fbp/_fbc): Meta’ya gönderildikten hemen sonra, ödeme tamamlanmazsa en geç 7 gün içinde silinir. Ölçüm kaydı (olay kimliği, durum, tutar): 25 ay.',
          'Meta’ya aktarılan veriler Meta’nın saklama politikasına tabidir.',
        ]}
      />

      <Eyebrow>Haklarınız</Eyebrow>
      <H2>KVKK m.11 kapsamındaki haklarınız</H2>
      <List
        items={[
          'Kişisel verilerinizin işlenip işlenmediğini öğrenme',
          'İşlenmişse buna ilişkin bilgi talep etme',
          'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
          'Yurt içinde / yurt dışında aktarıldığı üçüncü kişileri bilme',
          'Eksik veya yanlış işlenmişse düzeltilmesini isteme',
          'Silinmesini veya yok edilmesini isteme (kanuni saklama süreleri saklı kalmak kaydıyla)',
          'Otomatik sistemlerle aleyhinize bir sonuç ortaya çıkmışsa buna itiraz etme',
          'Kanuna aykırı işleme nedeniyle zarara uğradıysanız tazminat talep etme',
        ]}
      />

      <Eyebrow>Başvuru</Eyebrow>
      <H2>Bize nasıl ulaşırsınız</H2>
      <P>
        Yukarıdaki haklarınızı kullanmak için talebinizi{' '}
        <a href={`mailto:${co.email}`} style={{ color: 'var(--color-honey-amber-text)' }} lang="en">
          {co.email}
        </a>{' '}
        e-posta adresimize veya yazılı olarak şirket adresimize iletebilirsiniz. Başvurunuz en geç 30 gün içinde
        yanıtlanır.
      </P>

      <InfoBox title="Son Güncelleme">{LEGAL_LAST_UPDATED}</InfoBox>
    </StaticPageLayout>
  )
}
