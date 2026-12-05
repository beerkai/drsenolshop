// ═══════════════════════════════════════════════════════════════
// Miras — statik hasat günlüğü. Liste: /blog, yazı: /blog/[slug]
// İleride MDX veya CMS ile genişletilebilir
// ═══════════════════════════════════════════════════════════════

export interface MirasJournalPost {
  slug: string
  title: string
  excerpt: string
  /** ISO date YYYY-MM-DD */
  publishedAt: string
  category: string
  /** Detay sayfası gövdesi — paragraflar */
  body: string[]
  /** draft: vitrinde "taslak" bandı, sitemap dışı, noindex */
  status?: 'published' | 'draft'
  /** Sahibin yayınlamadan okuması gereken not */
  reviewNote?: string
}

export const MIRAS_JOURNAL_POSTS: MirasJournalPost[] = [
  {
    slug: 'saitabat-2026-ilkbahar-hasadi',
    title: 'Saitabat 2026 ilkbahar hasadı',
    excerpt:
      '1.100 metre rakımda kekik ve endemik çiçek florasından süzülen ilk damlalar laboratuvara gönderildi.',
    publishedAt: '2026-04-12',
    category: 'Hasat günlüğü',
    body: [
      'Nisanın ikinci haftasında Saitabat yamaçlarında kekik ve erken çiçek kuşağı açıldı. Kovanlar, gece serinliği ve gündüz güneşinin net ayrıldığı 1.100 metre hattında; salgı henüz koyulaşmadan alındı.',
      'Petekler önce sıcaklık ve nem kontrolünden geçti, ardından soğuk süzüm hattına alındı. Pastörizasyon yok: bal, kovan sıcaklığına yakın bir bantta cam kavanoza aktarıldı. Bu partinin hasat kodu 26-STB-ILK olarak kayda geçti.',
      'Numuneler aynı gün bağımsız laboratuvara yola çıktı. Onay bekleyen panel HMF, prolin, diastaz, nem ve polen dağılımını kapsıyor.',
      'İlkbahar seçkisi sınırlıdır. Flora kapandığında o mevsimin kavanozu da kapanır; sonraki damla bir sonraki çiçeklenmeyi bekler.',
    ],
  },
  {
    slug: 'laboratuvar-prolin-olcumu',
    title: 'Laboratuvar notu: prolin ve diastaz',
    excerpt:
      'Her parti bal için prolin, diastaz ve HMF değerlerinin neden etiketin ayrılmaz parçası olduğu.',
    publishedAt: '2026-03-08',
    category: 'Bilim',
    body: [
      'Dr. Şenol laboratuvarında her hasat partisi için aynı minimum kalite eşiği geçerlidir. Rapor onaylanmadan lot satışa çıkmaz. Bu kural, 1985’ten beri köyde tutulan defterin laboratuvar diline çevrilmiş halidir.',
      'Prolin, balın olgunluğunu ve doğal protein izini gösterir. Düşük prolin, erken hasat veya sulandırma şüphesini açar. Diastaz (amilaz) ise canlı enzimdir; aşırı ısı veya uzun depolama aktiviteyi düşürür. Bu yüzden süzümü kovan sıcaklığına yakın tutar, balı pastörize etmeyiz.',
      'HMF, ısıl işlem veya uzun beklemenin kimyasal izidir. Yasal üst sınır 40 mg/kg’dır; hedefimiz 10 mg/kg’ın altıdır. Yüksek HMF, market rafında ısınmış veya uzun bekletilmiş balın tipik işaretidir.',
      'Bu üç değer, polen analizi ve şeker profiliyle birlikte okunur. Yayımlanan belgeler analizler sayfasında yer alır.',
    ],
  },
  {
    slug: 'ham-bal-ne-demek',
    title: 'Ham bal: sitede ne diyoruz',
    excerpt:
      'Pastörize edilmeyen, endüstriyel filtreden geçmeyen ve lotu belgelenen bal. Sağlık vaadi yok; tanım hikâye ve bilim sayfalarından.',
    publishedAt: '2026-12-05',
    category: 'Taslak',
    status: 'draft',
    reviewNote:
      'Sahip onayı bekliyor. Rakım, flora ve 1985 tarihi hikâye sayfasındaki cümlelerden alındı. Sağlık iddiası eklenmedi. Yayınlamadan önce metni okuyun.',
    body: [
      'Saitabat, hikâye sayfasında Uludağ\'ın 1.100 metre rakımlı flora kuşağında, kestane, ıhlamur ve çamın aynı yamaçta buluştuğu bir mikro-iklim olarak anlatılır. Arıcılık 1985\'ten beri burada sürüyor.',
      'Anasayfadaki tanım da aynı çizgidedir: bal pastörize edilmez ve endüstriyel filtreden geçirilmez. Bilim sayfası bunu şöyle bağlar: ısıl işlem uygulanmaz; süzüm, enzimleri koruyacak sıcaklık bandında tutulur.',
      'Ham bal bu sitede bir sağlık vaadi değildir. Her kavanozun arkasında hasat kaydı, laboratuvar analizi ve lot takibi olduğu söylenir. Rapor onaylanmadan o lot satışa çıkmaz.',
      'Okurken analiz belgesine bakmak için analizler sayfasına, ölçülen değerlere bilim yaklaşımımız sayfasına geçebilirsiniz.',
    ],
  },
  {
    slug: 'bal-analizi-nasil-okunur',
    title: 'Bal analizi nasıl okunur',
    excerpt:
      'HMF, prolin, diastaz, nem, şeker profili ve polen: bilim sayfasındaki panelin kısa okuma rehberi.',
    publishedAt: '2026-12-05',
    category: 'Taslak',
    status: 'draft',
    reviewNote:
      'Sahip onayı bekliyor. Sayılar bilim yaklaşımımız sayfasındaki hedef ve yasal sınırdır. Mevcut "Laboratuvar notu: prolin ve diastaz" yazısıyla örtüşür; hangisinin kalacağına sahip karar versin.',
    body: [
      'Bilim yaklaşımımız sayfası, hasat kapandıktan sonra her partiden numune alındığını ve TÜRKAK akreditasyonuna sahip bağımsız laboratuvarlara gönderildiğini yazar. Rapor onaylanmadan lot satışa çıkmaz.',
      'Aynı sayfadaki panel şöyle okunur. HMF, ısıl işlem veya uzun beklemenin izidir; sitede hedef 10 mg/kg\'ın altı, yasal üst sınır 40 mg/kg olarak durur. Prolin olgunluk ve doğal protein izidir. Diastaz (amilaz) canlı enzimdir ve aşırı ısıda düşer.',
      'Nem, fermentasyon riskini kontrol eder. Şeker profili ve C4, ilave şeker veya şurup karışımının tespiti için yazılmıştır. Polen analizi botanik kaynağı — kestane, ıhlamur, çiçek — gösterir. Fenolik madde flora ve oksidatif profil olarak anılır.',
      'Yayımlanan PDF belgeler analizler sayfasındadır. Bir kavanozun kendi belgesi varsa ürün sayfasındaki laboratuvar bağlantısı o dosyaya gider; yoksa genel analizler sayfasına düşersiniz.',
    ],
  },
  {
    slug: 'kestane-bali',
    title: 'Kestane balı: sitedeki flora notu',
    excerpt:
      'Kestane, hikâye sayfasında Saitabat florasının bir parçasıdır. Bu taslak fayda iddiası kurmaz.',
    publishedAt: '2026-12-05',
    category: 'Taslak',
    status: 'draft',
    reviewNote:
      'Sahip onayı bekliyor. Metin yalnızca hikâye ve bilim sayfalarındaki flora / polen cümlelerine dayanır. Hangi ürünlerin kestane balı olduğu ürün kayıtlarından doğrulanmalı. Fayda cümlesi yazılmadı.',
    body: [
      'Hikâye sayfası Saitabat\'ı, kestane, ıhlamur ve çamın aynı yamaçta buluştuğu bir mikro-iklim diye anlatır. Bu, tek bir kavanozun tamamının kestane balı olduğu anlamına gelmez.',
      'Bilim sayfası polen analizini botanik kaynağı okumak için kullanır ve örnek olarak kestaneyi, ıhlamuru ve çiçeği sayar. Bir lotun kestane olup olmadığı, o lotun polen raporunda yazar.',
      'Bu not sağlık, enerji veya hastalık üzerine bir cümle kurmaz. Ürün sayfasındaki analiz belgesi veya analizler sayfasındaki PDF, o partinin kaydıdır.',
    ],
  },
]

export function getMirasJournalPost(slug: string): MirasJournalPost | undefined {
  return MIRAS_JOURNAL_POSTS.find((p) => p.slug === slug)
}

export function listMirasJournalPosts(): MirasJournalPost[] {
  return [...MIRAS_JOURNAL_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )
}

export function listPublishedMirasJournalPosts(): MirasJournalPost[] {
  return listMirasJournalPosts().filter((post) => post.status !== 'draft')
}

export function formatMirasJournalDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}
