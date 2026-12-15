// ═══════════════════════════════════════════════════════════════
// Eski tema metinleri → güncel Türkçe karşılıkları
//
// Tema editörü tüm içeriği site_settings'e yazdığı için kod
// varsayılanını değiştirmek DB kaydındaki eski metni ezmez.
// Burada yalnızca eski varsayılanla BİREBİR eşleşen metinler
// değiştirilir; admin'in kendi yazdığı metne dokunulmaz.
// ═══════════════════════════════════════════════════════════════

const LEGACY_BASE: Record<string, string> = {
  // Hero
  'Tek Hasat Arıcılığı & Miras • Saitabat, 1985': "Saitabat Köyü • 1985'ten beri arıcılık",
  "Saitabat'ın sessiz dağlarından, 1985'ten bu yana tek hasat arı mucizeleri.":
    "Saitabat'ın sakin yamaçlarından, yılda bir kez hasat edilen ham bal.",
  'Uludağ eteklerinin el değmemiş 1100 metre rakım florası; pastörize edilmemiş, endüstriyel filtre görmemiş, saf apiterapi mirası.':
    'Uludağ eteklerinde, 1.100 metre rakımdaki doğal florada üretilir. Pastörize edilmez, endüstriyel filtreden geçirilmez.',
  '2025 Rezerve Hasat Koleksiyonu Keşfet': '2026 Hasadını İnceleyin',
  '2025 Hasadını Keşfet': '2026 Hasadını İnceleyin',
  '2025 Hasadını İnceleyin': '2026 Hasadını İnceleyin',
  'GPS Koor: 40.1683° N, 29.2155° E': 'Konum: 40.1683° K, 29.2155° D',
  'Rakım: 1100 Metre • Uludağ Endemik Flora Kuşağı': 'Rakım: 1.100 m • Uludağ endemik flora kuşağı',
  'Tek Hasat • Sınırlı Rezerv': 'Yılda Tek Hasat • Sınırlı Sayıda',
  'İşlenmemiş, pastörize edilmemiş, saf flora ile kovan sıcaklığında şişelendi.':
    'Pastörize edilmeden, ısıl işlem görmeden kovan sıcaklığında kavanoza alınır.',
  '2024–2025 Kestane & Karakovan Seçkisi Yayında': '2025–2026 kestane ve karakovan balları satışta',
  '2024–2025 kestane ve karakovan balları satışta': '2025–2026 kestane ve karakovan balları satışta',

  // Menü
  Miras: 'Hikâyemiz',
  'Arıcılık & Hikaye': 'Hikâyemiz',
  Çanta: 'Sepet',

  // Hasat metrikleri ve değerler şeridi
  '%100 Ham & Canlı': '%100 Ham',
  'Saflık Standardı': 'Saflık',
  'Isıl İşlemsiz • Filtresiz': 'Isıl işlemsiz • Filtresiz',
  'Doğal Flora Rakımı': 'Flora Rakımı',
  'Akredite Sertifika': 'Akredite Analiz',
  'TÜRKAK Onay': 'TÜRKAK Onaylı',
  'Saf & Canlı': 'Saflık',
  Lojistik: 'Paketleme',
  'Özel Isı Korumalı Paket': 'Isı Korumalı Kutu',

  // Editoryal akış (varsayılan olarak kapalı)
  'Küratör Seçkisi & Günlük Akış': 'Seçtiklerimiz',
  'Miras ve Hasat Günlüğü': 'Hasat Günlüğü',
  'Miras Fotoğrafı': 'Arşivden',
  'Arı Poleni & Saf Propolis İksiri': 'Arı Poleni ve Saf Propolis',
  'Hücresel canlılık için mevsimin ilk polen hasadı, elle ayıklanmış.':
    'Mevsimin ilk polen hasadı, elle ayıklanmış.',
  'Arı sütü ve yabani propolis içeren lüks cilt eliksiri.':
    'Arı sütü ve yabani propolis içeren cilt bakım yağı.',
  'Özel Rezerve Kutusu': 'Sınırlı Hediye Kutusu',
  'Mevsimlik Koleksiyoncu Sandığı': 'Mevsim Hediye Sandığı',
  'Kalan Rezerve: 14 Adet': 'Son 14 adet',
  'Rezerve Et': 'Sipariş Ver',

  // Günlük bölümü
  'Polen yoğunluğu: %88 Kestane & Ihlamur. Isıl işlem görmeden 38°C kovan sıcaklığında şişelenmiştir.':
    'Polen yoğunluğu: %88 Kestane & Ihlamur. Isıl işlem görmeden, 38°C kovan sıcaklığında kavanoza alınmıştır.',
  'Neden Ham Bal? Canlı enzimler, saf flora ve zamanın sabrı.':
    'Neden ham bal? Enzimleri bozulmamış, poleni ayrıştırılmamış, acele edilmemiş.',
  "Pastörize edilmemiş, endüstriyel filtrelerle polenleri ayrıştırılmamış canlı besin. Bursa'nın el değmemiş kestane ve çam florasından doğrudan cam kavanozlara aktarılır.":
    "Ham bal pastörize edilmez, endüstriyel filtreyle poleninden ayrılmaz. Bursa'nın kestane ve çam florasından geldiği gibi cam kavanoza alınır.",
  "Geleneksel market ballarının aksine, Dr. Şenol hasatlarında bal kristalleri kusur değil; yaşamın, saflığın ve polen zenginliğinin en berrak kanıtıdır. 1985'ten bu yana doğanın akışına müdahale etmiyoruz.":
    "Market ballarının aksine, Dr. Şenol ballarında kristalleşme bir kusur değil; saflığın ve polen zenginliğinin doğal bir işaretidir. 1985'ten beri doğanın işine karışmıyoruz.",
  '0.0%': '%0',
  'İlave Şeker / C4': 'İlave Şeker (C4)',
  '1100m': '1.100 m',
  'Arıcılık Hafızası': 'Arıcılık Tecrübesi',
  "Saitabat'a Yolculuk →": 'Saitabat Köyünü Tanıyın →',

  // Goldylium bloğu
  'Lüks Apiterapi Kozmetiği': 'Apiterapi Kozmetiği',
  'Arı sütünün gençleştirici biyomolekülleri ile yüksek dağ propolisinin hücresel onarım gücü, parizyen formülasyonla buluşuyor.':
    'Arı sütünün gençleştirici biyomolekülleri ile yüksek dağ propolisinin hücresel onarım gücü, Paris usulü formüllerle buluşuyor.',

  // Instagram ve bülten
  'Görsel Akış': 'Bizi Takip Edin',
  '@drsenol.shop Instagram Topluluğu': "Instagram'da @drsenol.shop",
  'Özel İletişim Hattı': 'E-Bülten',
  'Hasat Bildirimleri & Rezerve Seçkiler': 'Yeni hasatlardan ilk siz haberdar olun',
  'Yılda yalnızca birkaç kez, kovanlar açıldığında gönderilen sessiz hasat bültenine kaydolun. Reklamsız, yalnızca saf arıcılık kayıtları.':
    'Yılda yalnızca birkaç kez, yeni hasat çıktığında e-posta gönderiyoruz. Reklam yok, yalnızca arıcılık haberleri.',
  'Kayıt Ol →': 'Abone Ol →',
  'Dilediğiniz an tek tıkla üyelikten ayrılabilirsiniz.':
    'İstediğiniz zaman tek tıkla abonelikten çıkabilirsiniz.',

  // Footer
  'Saitabat Mirası & Laboratuvar': "Saitabat'tan Laboratuvara",
  "Uludağ eteklerinde, Saitabat Köyü'nün endemik florasında 1985'ten bu yana süregelen butik arıcılık, analiz sertifikalı saf bal ve biyoteknolojik apiterapi formülleri.":
    "1985'ten beri Uludağ eteklerindeki Saitabat Köyü'nde arıcılık yapıyoruz. Analiz raporlu ham bal ve apiterapi ürünleri.",
  'Editöryal Notlar': 'Bülten',
  'Sessiz Lüks & Saf Doğa': 'Saf doğa, titiz bilim',

  // Vitrin ve ürün etiketleri
  'Keşfet · Seçki': 'Çok Satanlar',
  Varyantta: 'Seçeneğe göre',
}

const HERO_SUB =
  "Uludağ eteklerinde, 1.100 metre rakımdaki florada üretilen ham bal. Cam kavanozda, Saitabat Köyü'nden."
const HERO_SUB_MOBILE = "Saitabat Köyü'nden, Uludağ eteklerinde üretilen ham bal."
const CERT_BODY = 'Nanolab Akademi (TÜRKAK AB-0876-T): çiçek, kestane ve çam balı analiz raporları, 10.06.2021.'
const JOURNAL_TITLE = "Saitabat'tan kavanoza: ballarımızı yakından tanıyın."
const JOURNAL_P1 =
  "Dr. Şenol ballarını 1985'ten beri Uludağ eteklerindeki Saitabat Köyü'nde üretiyoruz. Kestane ve çam florasından gelen ballar cam kavanozda sunulur."
const JOURNAL_P2 =
  'Ballarda kristalleşme doğal bir olaydır ve tek başına bir kalite sonucu vermez. Yayımlanan analiz raporlarını aşağıdan inceleyebilirsiniz.'
const GOLD_INTRO = 'Arı sütü ve propolis içeren, Paris usulü formüllerle hazırlanan cilt bakım ürünleri.'
const FOOTER_BODY =
  "1985'ten beri Uludağ eteklerindeki Saitabat Köyü'nde arıcılık yapıyoruz. Ham bal ve apiterapi ürünleri; yayımlanan analiz raporları Analizler sayfasında."

// Doğrulanamayan rozet ve iddialar kaldırıldı (2026-12-15). DB'de kayıtlı eski/mevcut
// varsayılan metinler de birebir eşleşirse yeni metne çevrilir.
const CLAIM_FIXES: Record<string, string> = {
  // Hero
  'Uludağ eteklerinin el değmemiş 1100 metre rakım florası; pastörize edilmemiş, endüstriyel filtre görmemiş, saf apiterapi mirası.': HERO_SUB,
  'Uludağ eteklerinde, 1.100 metre rakımdaki doğal florada üretilir. Pastörize edilmez, endüstriyel filtreden geçirilmez.': HERO_SUB,
  'İşlenmemiş, pastörize edilmemiş, saf flora ile kovan sıcaklığında şişelendi.': HERO_SUB_MOBILE,
  'Pastörize edilmeden, ısıl işlem görmeden kovan sıcaklığında kavanoza alınır.': HERO_SUB_MOBILE,
  'Rakım: 1100 Metre • Uludağ Endemik Flora Kuşağı': 'Rakım: 1.100 m • Uludağ flora kuşağı',
  'Rakım: 1.100 m • Uludağ endemik flora kuşağı': 'Rakım: 1.100 m • Uludağ flora kuşağı',
  'Hasat Kodu: 25-STB-01': 'Saitabat Köyü • Uludağ',
  // Hasat metrikleri / şerit
  '%100 Ham & Canlı': 'Saitabat Köyü',
  '%100 Ham': 'Saitabat Köyü',
  'HMF Değeri: <10 mg/kg': "1985'ten beri arıcılık",
  'Akredite Laboratuvar Analizli': 'TÜRKAK akrediteli laboratuvarda analiz edildi',
  'Saflık Standardı': 'Üretim',
  'Saf & Canlı': 'Üretim',
  Saflık: 'Üretim',
  'Isıl İşlemsiz • Filtresiz': 'Uludağ eteklerinde',
  'Isıl işlemsiz • Filtresiz': 'Uludağ eteklerinde',
  'HMF Değeri': 'Arıcılık',
  '<10': "1985'ten beri",
  'Yasal limit: 40 mg/kg': 'Dr. Şenol',
  'Akredite Sertifika': 'Analiz',
  'Akredite Analiz': 'Analiz',
  'TÜRKAK Onay': 'Nanolab • TÜRKAK',
  'TÜRKAK Onaylı': 'Nanolab • TÜRKAK',
  'Parti No: #25-STB': 'AB-0876-T • 2021 raporları',
  'Isıl İşlemsiz Ham Bal': "1985'ten beri",
  'Üniversite Onaylı Rapor': 'TÜRKAK akrediteli lab. raporları',
  // Editoryal akış
  'Arı Poleni & Saf Propolis İksiri': 'Arı Poleni ve Propolis',
  'Arı Poleni ve Saf Propolis': 'Arı Poleni ve Propolis',
  'Hücresel canlılık için mevsimin ilk polen hasadı, elle ayıklanmış.': 'Mevsimin ilk polen hasadı, elle ayıklanmış.',
  'Ham & Filtresiz': 'Ham Bal',
  'Yüksek Biyoaktif': 'Propolis',
  'Saf Ham Propolis Ekstraktı %30': 'Propolis Ekstraktı %30',
  'Doğanın dengesine saygı; laboratuvar hilesi yok, ısıl işlem yok, sadece zaman ve arılar.': 'Doğanın işine karışmadan; zaman ve arılar.',
  'Doğal Kristalizasyon': 'Kristalleşmiş bal',
  'Canlı Ferment': 'Bal kaşığı',
  // Günlük bölümü
  'Analiz Sertifikası #2024-STB': 'Analiz Raporları',
  'Polen yoğunluğu: %88 Kestane & Ihlamur. Isıl işlem görmeden 38°C kovan sıcaklığında şişelenmiştir.': CERT_BODY,
  'Polen yoğunluğu: %88 Kestane & Ihlamur. Isıl işlem görmeden, 38°C kovan sıcaklığında kavanoza alınmıştır.': CERT_BODY,
  'Saitabat Günlüğü • Bölüm 03': 'Saitabat Günlüğü',
  'Kovan No. 19': 'Uludağ • 1985',
  'Neden Ham Bal? Canlı enzimler, saf flora ve zamanın sabrı.': JOURNAL_TITLE,
  'Neden ham bal? Enzimleri bozulmamış, poleni ayrıştırılmamış, acele edilmemiş.': JOURNAL_TITLE,
  "Pastörize edilmemiş, endüstriyel filtrelerle polenleri ayrıştırılmamış canlı besin. Bursa'nın el değmemiş kestane ve çam florasından doğrudan cam kavanozlara aktarılır.": JOURNAL_P1,
  "Ham bal pastörize edilmez, endüstriyel filtreyle poleninden ayrılmaz. Bursa'nın kestane ve çam florasından geldiği gibi cam kavanoza alınır.": JOURNAL_P1,
  "Geleneksel market ballarının aksine, Dr. Şenol hasatlarında bal kristalleri kusur değil; yaşamın, saflığın ve polen zenginliğinin en berrak kanıtıdır. 1985'ten bu yana doğanın akışına müdahale etmiyoruz.": JOURNAL_P2,
  "Market ballarının aksine, Dr. Şenol ballarında kristalleşme bir kusur değil; saflığın ve polen zenginliğinin doğal bir işaretidir. 1985'ten beri doğanın işine karışmıyoruz.": JOURNAL_P2,
  '0.0%': '1985',
  '%0': '1985',
  'İlave Şeker / C4': 'Arıcılığa Başlangıç',
  'İlave Şeker (C4)': 'Arıcılığa Başlangıç',
  '40 Yıl': '3',
  'Arıcılık Hafızası': 'Yayımlanan Analiz Raporu',
  'Arıcılık Tecrübesi': 'Yayımlanan Analiz Raporu',
  'Hasat Raporunu İncele': 'Analiz Raporlarını İncele',
  // Goldylium
  'Arı sütünün gençleştirici biyomolekülleri ile yüksek dağ propolisinin hücresel onarım gücü, parizyen formülasyonla buluşuyor.': GOLD_INTRO,
  'Arı sütünün gençleştirici biyomolekülleri ile yüksek dağ propolisinin hücresel onarım gücü, Paris usulü formüllerle buluşuyor.': GOLD_INTRO,
  'FAZ I • YENİLENME': 'FAZ I',
  'FAZ II • ONARIM': 'FAZ II',
  'FAZ 0 • ARINMA': 'FAZ 0',
  'Bariyer Onarıcı Gece Balsamı': 'Gece Balsamı',
  'Hücresel Çiçek Suyu Tonik': 'Çiçek Suyu Tonik',
  'Kolajen sentezini destekleyen taze dondurulmuş arı sütü ve yabani lavanta özü.': 'Arı sütü ve yabani lavanta özü içeren serum.',
  'Uludağ kestane propolisi ve soğuk sıkım hodan yağı ile yoğun hücresel gece bakımı.': 'Uludağ kestane propolisi ve soğuk sıkım hodan yağı içeren gece balsamı.',
  'Arıların tozlaştırdığı yabani dağ kekliği ve ıhlamur hidrosolü ile pH dengeleyici.': 'Yabani dağ kekliği ve ıhlamur hidrosolü içeren tonik.',
  'Laboratuvar Güvencesi: %100 Doğal Kökenli Biyoaktifler': 'Arı ürünleri içeren cilt bakım formülleri',
  // Footer
  "Uludağ eteklerinde, Saitabat Köyü'nün endemik florasında 1985'ten bu yana süregelen butik arıcılık, analiz sertifikalı saf bal ve biyoteknolojik apiterapi formülleri.": FOOTER_BODY,
  "1985'ten beri Uludağ eteklerindeki Saitabat Köyü'nde arıcılık yapıyoruz. Analiz raporlu ham bal ve apiterapi ürünleri.": FOOTER_BODY,
  'Sessiz Lüks & Saf Doğa': 'Saitabat, Uludağ',
  'Saf doğa, titiz bilim': 'Saitabat, Uludağ',
}

const LEGACY_COPY: Record<string, string> = { ...LEGACY_BASE, ...CLAIM_FIXES }

type NavLike = { id?: unknown; label?: unknown }

/** Mobil menüde ana sayfa sekmesi: "Keşfet" yalnızca bu id için değişir */
function fixNavItem<T extends NavLike>(item: T): T {
  if (item.id === 'kesfet' && item.label === 'Keşfet') return { ...item, label: 'Ana Sayfa' }
  return item
}

function replaceDeep(value: unknown): unknown {
  if (typeof value === 'string') return LEGACY_COPY[value] ?? value
  if (Array.isArray(value)) return value.map(replaceDeep)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = replaceDeep(v)
    return out
  }
  return value
}

export function normalizeLegacyCopy<T extends { editorial: { mobileNav: NavLike[] } }>(content: T): T {
  const next = replaceDeep(content) as T
  return {
    ...next,
    editorial: { ...next.editorial, mobileNav: next.editorial.mobileNav.map(fixNavItem) },
  }
}
