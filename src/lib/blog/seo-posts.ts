import type { MirasJournalPost } from './types'

/** Yayındaki SEO blog yazıları (Aralık 2026) */
export const SEO_BLOG_POSTS: MirasJournalPost[] = [
  {
    slug: 'ham-bal-cesitleri-turkiye-rehberi',
    title: 'Ham bal çeşitleri: çiçek, kestane ve mevsim farkları',
    metaTitle: 'Ham bal çeşitleri rehberi | Dr. Şenol Shop',
    metaDescription:
      'Çiçek, kestane ve karışım balların aroma, renk ve kullanım farkları. Pastörize edilmeyen ham bal seçerken nelere bakılır?',
    excerpt:
      'Renk, aroma ve kıvam balın hangi floradan geldiğini anlatır. Ham bal seçerken çeşitleri karıştırmadan okumak için pratik bir rehber.',
    publishedAt: '2026-12-06',
    category: 'Ham bal',
    coverImage: '/blog/ham-bal-cesitleri-turkiye-rehberi/cover-ham-bal-cesitleri_1600x900.webp',
    coverImageAlt:
      'Çayır önünde ahşap masada dizilmiş dört Dr. Şenol ham bal kavanozu: süzme çiçek, kestane, kestane-ıhlamur ve çam balı',
    coverCaption: 'Fotoğraf: Dr. Şenol Shop',
    relatedSlugs: [
      'gercek-bal-nasil-anlasilir-laboratuvar',
      'bal-saklama-kristallesme-rehberi',
      'laboratuvar-prolin-olcumu',
    ],
    sections: [
      {
        paragraphs: [
          'Türkiye\'de market raflarında yüzlerce kavanoz görürüz; etikette hep "bal" yazar. Oysa arı, aynı kovanın içinde bile mevsime göre farklı nektar toplar. Çiçek balı ile kestane balının rengi, tadı ve kıvamı birbirinden uzaktır. Ham bal derken, pastörize edilmeyen, filtre baskısıyla özü boşaltılmayan ve mümkün olduğunca kovan sıcaklığına yakın süzülen balı kastediyoruz. Dr. Şenol Shop\'ta bu tanım, [[hikâyemiz|/hikaye]] ve [[bilim yaklaşımımız|/bilim-yaklasimimiz]] sayfalarında anlatıldığı gibi laboratuvar onaylı her lot için geçerlidir; bu yazı çeşitleri tanıtmak içindir, tedavi vaadi değildir.',
          'Bal çeşidini seçerken önce soru şudur: Nerede kullanacaksınız? Kahvaltıda hafif bir tat mı, yoğun aromalı bir pekmez kıvamı mı, yoksa tariflerde nötr bir tatlandırıcı mı? Cevap, florayı ve hasat mevsimini okumanıza yardım eder. Aşağıda en sık aranan grupları, Türkiye\'deki alışkanlıklarla birlikte özetliyoruz.',
        ],
      },
      {
        heading: 'Süzme çiçek balı: hafif aroma, günlük sofra',
        paragraphs: [
          'Çoklu çiçek nektarından gelen süzme çiçek balı, genelde açık amber renklidir ve akışkandır. Tadı keskin değildir; çocuklu aileler ve hafif tat sevenler için sık tercih edilir. Rengi yıla ve bölgeye göre açık sarıdan koyu altına kayabilir; bu yüzden yalnızca renge bakarak "saflık" yorumu yapmak yanıltıcıdır.',
          'Sitemizdeki [[Süzme Çiçek Balı|/urun/cicek-bali]] örneği, klasik günlük kullanım çizgisindedir. Kahvaltıda, yoğurt veya sıcak içeceklerde tatlandırıcı olarak kullanılabilir. Ham bal olduğu için zamanla kristalleşmesi doğaldır; bunun saklama ve kaliteyle ilişkisini [[bal saklama rehberimizde|/blog/bal-saklama-kristallesme-rehberi]] ayrıca anlatıyoruz.',
        ],
      },
      {
        heading: 'Kestane balı: koyu renk, belirgin aroma',
        paragraphs: [
          'Kestane florasından üretilen bal, daha koyu renklidir ve aroması tanınabilir şekilde yoğundur. Türkiye\'de özellikle Karadeniz ve yüksek rakımlı orman kuşaklarında kestane hasadı yapılır. Saitabat yamaçlarında kestane, ıhlamur ve çam aynı mikro-iklimde buluştuğu için polen raporu, bir kavanozun baskın florasını gösterir.',
          '[[Kestane Balı|/urun/kestane-bali]] ürün sayfasında lota özel analiz belgesi varsa oradan bakabilirsiniz; yoksa genel [[analizler|/analizler]] sayfamızdaki raporlar referanstır. Kestane ile ıhlamur florasını bir arada görmek isterseniz [[Kestane ve Ihlamur Balı|/urun/kestane-ihlamur-bali]] karışım notlarına göz atın. Aroma güçlü olduğu için tariflerde daha az miktar yeterli olabilir; bu bir "güç" iddiası değil, mutfak pratiğidir.',
        ],
        image: {
          src: '/blog/ham-bal-cesitleri-turkiye-rehberi/inline-cicek-kestane-renk-karsilastirma_1600x1067.webp',
          alt: 'Yan yana iki bal kavanozu: solda açık amber çiçek balı, sağda koyu kızıl-kahve kestane balı; yanında kestane yaprağı, kestane dikeni ve sarı kır çiçekleri',
          caption: 'Fotoğraf: Dr. Şenol Shop',
        },
      },
      {
        heading: 'Karışım ve aromalı süzümler',
        paragraphs: [
          'Zencefil, propolis damlası veya farklı floraların aynı kavanozda sunulduğu ürünler markette çoğaldı. Burada iki ayrım yapın: balın kendisi tek floradan mı, yoksa bal + bitkisel karışım mı? Etiket ve içerik listesi bunu söyler. [[Ginger & Flora|/urun/ginger-flora]] gibi aromalı süzümler, çiçek balı tabanı üzerine hazırlanmış ayrı bir ürün ailesidir.',
          'Superblend ve Vitalis gibi arı ürünü karışımları ise bal dışında polen, arı sütü veya propolis içerir; çeşit rehberinin dışında, [[Superblend kullanım fikirleri|/blog/superblend-karisim-nasil-kullanilir]] yazısında anlatıyoruz. Gıda etiketinde alerjen ve bileşen listesini okumak her zaman ilk adımdır.',
        ],
      },
      {
        heading: 'Lot, hasat kodu ve laboratuvar paneli',
        paragraphs: [
          'Aynı çeşit adı taşıyan iki kavanoz, farklı yıllarda farklı HMF, nem ve prolin değerleri gösterebilir. Çünkü hava, hasat zamanı ve süzüm koşulları değişir. Dr. Şenol Shop\'ta rapor onaylanmadan lot vitrine çıkmaz; bu kural [[laboratuvar notumuzda|/blog/laboratuvar-prolin-olcumu]] özetlenmiştir.',
          'Çeşit seçtikten sonra bir sonraki adım, [[gerçek bal nasıl anlaşılır|/blog/gercek-bal-nasil-anlasilir-laboratuvar]] yazısındaki gibi belgeyi okumaktır. Polen dağılımı botanik kaynağı, şeker profili karışım şüphesini, prolin ve diastaz ise işlem ve olgunluk hakkında ipucu verir. Evde yapılan su-testi videoları yerine, mümkün olduğunda PDF raporu takip etmek daha sağlıklıdır.',
        ],
      },
      {
        heading: 'Koleksiyondan seçim',
        paragraphs: [
          'Hangi çeşitle başlayacağınıza karar veremiyorsanız [[koleksiyon|/koleksiyon]] sayfasından kategorilere göre filtreleyebilir veya [[ham bal kategorisi|/kategori/ari-urunleri-bal]] başlığı altındaki ürünleri inceleyebilirsiniz. Yılbaşı döneminde hediye seti arayanlar için [[Goldylium hediye rehberi|/blog/goldylium-yilbasi-hediye-rehberi]] ayrı bir başlıktır.',
          'Sorularınızı iletişim kanallarımızdan iletebilirsiniz; bu yazılar genel bilgilendirme amaçlıdır ve kişisel beslenme yerine geçmez.',
        ],
      },
    ],
    faq: [
      {
        question: 'Ham bal ile süzme bal aynı şey mi?',
        answer:
          'Etikette "süzme" ibaresi genelde kovanın petekten süzüldüğünü anlatır. "Ham" ise ısıl işlem görmediğini ve endüstriyel filtreden geçirilmediğini vurgular. Mağazamızda ikisi birlikte kullanılır: süzüm yöntemi + pastörize edilmeyen üretim.',
      },
      {
        question: 'Koyu renkli bal her zaman kestane balı mıdır?',
        answer:
          'Hayır. Bazı çiçek balları da koyulaşabilir. Kesin kaynak için polen analizi veya ürün etiketi gerekir; renk tek başına yeterli değildir.',
      },
      {
        question: 'Kristalleşen bal bozulmuş mudur?',
        answer:
          'Hayır. Doğal glikoz kristalleşmesi yaygındır. Saklama koşulları ve nem oranı kıvamı etkiler; ayrıntı için bal saklama yazımıza bakın.',
      },
    ],
  },
  {
    slug: 'gercek-bal-nasil-anlasilir-laboratuvar',
    title: 'Gerçek bal nasıl anlaşılır? Laboratuvar raporu okuma',
    metaTitle: 'Gerçek bal nasıl anlaşılır? | Laboratuvar rehberi',
    metaDescription:
      'Sahte bal uyarıları, HMF, prolin ve polen paneli. Evde testler yerine analiz belgesine nasıl bakılır?',
    excerpt:
      'Su bardağı testinden C4 şekerine: market ballarında güven için laboratuvar panelini satır satır okuma rehberi.',
    publishedAt: '2026-12-06',
    category: 'Rehber',
    coverImage: '/blog/gercek-bal-nasil-anlasilir-laboratuvar/cover-bal-ve-analiz-raporu_1600x900.webp',
    coverImageAlt:
      'Kestane balı kavanozu, yanında basılı analiz raporu, büyüteç ve kalem; arkada sıcak kır manzarası',
    coverCaption: 'Fotoğraf: Dr. Şenol Shop',
    relatedSlugs: ['ham-bal-cesitleri-turkiye-rehberi', 'bal-analizi-nasil-okunur', 'laboratuvar-prolin-olcumu'],
    sections: [
      {
        paragraphs: [
          'İnternette "gerçek bal böyle anlaşılır" başlıklı onlarca video var: kaşıkla döndür, suda çözülmesin, tüyü çeksin. Bu hızlı testler eğlenceli olabilir ama hukuki veya bilimsel kesinlik vermez. Türkiye\'de ticari bal, Gıda Kodeksi ve Türk Gıda Kodeksi tebliğlerine tabidir; güvenilir yol, bağımsız laboratuvar raporudur. Dr. Şenol Shop\'ta her lot için HMF, prolin, diastaz, nem ve polen gibi parametreler izlenir; sonuçlar [[analizler|/analizler]] sayfasında yayımlanır.',
          'Bu yazı tıbbi teşhis veya tedavi önerisi değildir. Amaç, alışveriş yaparken etikette ne arayacağınızı ve PDF raporda hangi satırlara bakacağınızı anlatmaktır.',
        ],
      },
      {
        heading: 'Etikette ve ambalajda ilk kontrol',
        paragraphs: [
          'Üretici adı, lot veya şarj numarası, net miktar ve son tüketim tarihi olmalıdır. "Bal karışımı" veya "glikoz şurubu ilaveli" gibi ifadeler varsa ürün saf çiçek balı değildir. Menşei belirsiz, aşırı ucuz ve sürekli aynı koyu renk sunan kavanozlar dikkat çekmelidir; yine de tek başına karar vermek için yeterli değildir.',
          'Ham bal iddiası için üreticinin süzüm ve ısı politikasını okuyun. [[Bilim yaklaşımımız|/bilim-yaklasimimiz]] sayfasında pastörize edilmediği ve süzümün düşük sıcaklık bandında yapıldığı anlatılır. Bu, lezzet tercihidir; "şifa" vaadi değildir.',
        ],
        image: {
          src: '/blog/gercek-bal-nasil-anlasilir-laboratuvar/inline-etiket-kontrolu_1600x1067.webp',
          alt: 'Etiketi net görünen Süzme Çiçek Balı kavanozu, yanında büyüteç ve bal kaşığı ahşap masada',
          caption: 'Fotoğraf: Dr. Şenol Shop',
        },
      },
      {
        heading: 'HMF, prolin ve diastaz ne söyler?',
        paragraphs: [
          'HMF (hidroksimetilfurfural), ısıl işlem ve uzun beklemenin kimyasal izidir. Yasal üst sınır 40 mg/kg civarındadır; mağazamızda hedef çok daha düşük tutulur. Yüksek HMF, raf ömrü uzatılmış veya ısıtılmış balda görülür.',
          'Prolin, olgunluğa işaret eden amino asit türevidir; anormal düşük değer erken hasat veya sulandırma şüphesini gündeme getirir. Diastaz enzimi ise canlılık göstergesidir; aşırı ısıda düşer. [[Laboratuvar notu: prolin ve diastaz|/blog/laboratuvar-prolin-olcumu]] yazısında bu üçlü sitedeki hedeflerle birlikte anlatılır.',
        ],
      },
      {
        heading: 'Polen ve C4: menşei ile şeker kaynağı',
        paragraphs: [
          'Polen mikroskopisi, balın botanik haritasını çıkarır: kestane, ıhlamur, çiçek gibi. Etikette "kestane balı" yazıp raporda farklı baskın polen görmek tutarsızlık işaretidir. C4 bitki şekerleri ve fruktoz-glukoz oranı, tarım şurubu karışımı şüphesinde laboratuvarın baktığı alanlardan biridir.',
          'Raporu okurken tek satıra takılmayın; panel birlikte yorumlanır. Şüpheli bir sonuçta üreticiyle lot numarası üzerinden iletişim kurmak en doğrusudur.',
        ],
      },
      {
        heading: 'Sitede belgeye nasıl ulaşılır?',
        paragraphs: [
          'Genel raporlar [[analizler|/analizler]] menüsündedir. Ürün sayfasında "Laboratuvar" bağlantısı varsa o partiye özel PDF açılır. Örneğin [[Kestane Balı|/urun/kestane-bali]] veya [[Süzme Çiçek Balı|/urun/cicek-bali]] sayfalarını kontrol edebilirsiniz.',
          'Taslak niteliğindeki [[bal analizi nasıl okunur|/blog/bal-analizi-nasil-okunur]] içeriği de panel satırlarını özetler; yayınlanmış sürümle birlikte okunabilir.',
        ],
      },
      {
        heading: 'Alışveriş alışkanlığı',
        paragraphs: [
          'Tek seferlik dev indirim yerine, lotu belli ve belgesi erişilebilir üreticileri tercih etmek uzun vadede daha az sürpriz yaratır. [[Ham bal çeşitleri rehberi|/blog/ham-bal-cesitleri-turkiye-rehberi]] florayı seçmenize, bu yazı ise belgeyi okumanıza yardım eder.',
          'Sorularınız için [[iletişim|/iletisim]] formunu kullanabilirsiniz.',
        ],
      },
    ],
    faq: [
      {
        question: 'Su bardağı testi güvenilir mi?',
        answer:
          'Hayır. Yoğunluk ve çözünme hızı balın nemine ve şeker bileşimine bağlıdır; sahtelik tanısı için laboratuvar gerekir.',
      },
      {
        question: 'Her kavanozda ayrı analiz olmalı mı?',
        answer:
          'İdeal olan part lot başına rapordur. Üretici bazen aynı hasat partisi için tek rapor paylaşır; lot numarasının etiketle eşleştiğini kontrol edin.',
      },
      {
        question: 'Düşük fiyat bal her zaman sahte midir?',
        answer:
          'Hayır, ama maliyetler belli; sürekli piyasanın çok altında fiyat şüphe uyandırabilir. Belge ve üretici şeffaflığı birlikte değerlendirilmelidir.',
      },
    ],
  },
  {
    slug: 'bal-saklama-kristallesme-rehberi',
    title: 'Bal saklama ve kristalleşme: evde doğru kullanım',
    metaTitle: 'Bal saklama ve kristalleşme rehberi',
    metaDescription:
      'Bal nerede, hangi sıcaklıkta saklanır? Kristalleşme bozulma mı? Buzdolabı, ışık ve kapak için pratik öneriler.',
    excerpt:
      'Kristalleşme neden olur, ısıtırken nelere dikkat edilir? Ham balı evde saklarken aroma ve nem koruma ipuçları.',
    publishedAt: '2026-12-06',
    category: 'Mutfak',
    coverImage: '/blog/bal-saklama-kristallesme-rehberi/cover-kristallesmis-bal-kavanoz_1600x900.webp',
    coverImageAlt:
      'Ahşap rafta, alt kısmı doğal olarak kristalleşmiş kremsi bal kavanozu ve kaşıkta kristalleşmiş bal',
    coverCaption: 'Fotoğraf: Dr. Şenol Shop',
    relatedSlugs: ['ham-bal-cesitleri-turkiye-rehberi', 'gercek-bal-nasil-anlasilir-laboratuvar'],
    sections: [
      {
        paragraphs: [
          'Ham bal satın aldıktan sonra en sık gelen soru şudur: "Buzdolabına koyayım mı?" Genel kural, serin ve karanlık bir dolapta, sıkı kapaklı cam veya gıda uyumlu kapta saklamaktır. Buzdolabı düşük sıcaklıkta kristalleşmeyi hızlandırabilir; bu bozulma değil, fiziksel bir değişimdir.',
          'Bu rehber genel mutfak bilgisi verir; balın insan sağlığı üzerindeki etkilerine dair iddia içermez.',
        ],
      },
      {
        heading: 'Kristalleşme neden olur?',
        paragraphs: [
          'Bal glikoz ve fruktoz içerir. Zamanla glikoz kristalleşirse bal opak ve katılaşık görünür. Kestane ve bazı çiçek ballarında bu süreç hızlı, akasya tipi ballarda yavaş olabilir. Kristal yapısı ürünün sahte olduğu anlamına gelmez; aksine çoğu pastörize edilmemiş balda beklenen bir süreçtir.',
          'Sütun halinde beyazlaşma bazen yüzeyde şeker ayrışmasıdır. Küf kokusu, gaz çıkışı veya alkollü fermantasyon belirtisi görürseniz kavanozu tüketmeyin ve üreticiye bildirin.',
        ],
      },
      {
        heading: 'Sıcaklık, ışık ve nem',
        paragraphs: [
          'İdeal ortam yaklaşık 10–21 °C arası, doğrudan güneş almayan bir mutfak dolabıdır. Ocak kenarı veya kalorifer üstü sürekli ısı dalgalanması aromayı bozar ve HMF riskini artırır. Kapağı her kullanımdan sonra kapatın; nem girişi fermentasyon riskini yükseltir.',
          'Metal kaşık yerine ahşap veya seramik tercih edin; kapak kenarındaki balı temiz tutmak hijyen açısından yeterlidir.',
        ],
      },
      {
        heading: 'Kristalleşmiş balı yumuşatmak',
        paragraphs: [
          'Kavanozu kapalı şekilde 40 °C civarında su dolu kaba oturtarak yavaşça ısıtabilirsiniz. Mikrodalga veya kaynar su doğrudan teması enzim aktivitesini düşürür ve aromayı yakar; ham bal için önerilmez. Sadece akışkanlık için kısa süreli ısıtma yapıyorsanız kontrollü su banyosu daha güvenlidir.',
          'Sıvı hale geldikten sonra tekrar oda sıcaklığında saklayın; soğuk ortam yeniden kristalleşmeyi başlatabilir.',
        ],
        image: {
          src: '/blog/bal-saklama-kristallesme-rehberi/inline-benmari-yumusatma_1600x1067.webp',
          alt: 'Kristalleşmiş bal kavanozu, ılık su dolu tencerede (benmari) yavaşça yumuşatılıyor',
          caption: 'Fotoğraf: Dr. Şenol Shop',
        },
      },
      {
        heading: 'Satın alma ve lot takibi',
        paragraphs: [
          'Taze hasat balında nem oranı laboratuvarda ölçülür; evde nem ölçemezsiniz ama üreticinin raporunu okuyabilirsiniz. [[Analizler|/analizler]] ve ürün sayfalarındaki lot bağlantıları bu nedenle önemlidir.',
          'Çeşit seçimi için [[ham bal rehberi|/blog/ham-bal-cesitleri-turkiye-rehberi]], güven için [[gerçek bal yazısı|/blog/gercek-bal-nasil-anlasilir-laboratuvar]] ile birlikte okuyun.',
        ],
      },
    ],
    faq: [
      {
        question: 'Balın ömrü ne kadardır?',
        answer:
          'Uygun koşullarda yıllarca tüketilebilir. Etiketteki son tüketim tarihine uyun; kapağı açıldıktan sonra koku, köpük veya gaz oluşursa kullanmayın. Açık kavanozu serin ve karanlık yerde tutmak süreyi uzatır; bu süre ürün ve iklim koşuluna göre değişir.',
      },
      {
        question: 'Cam mı plastik mi?',
        answer:
          'Cam kavanoz aroma geçirmezliği açısından tercih edilir. Plastik uygunsa gıda teması onaylı olmalıdır.',
      },
      {
        question: 'Çocuklar için bal ne zaman?',
        answer:
          'Pediatristler genelde 12 ay altı bebeklere bal verilmemesini önerir (botulizm riski). Aile hekiminize danışın.',
      },
    ],
  },
  {
    slug: 'superblend-karisim-nasil-kullanilir',
    title: 'Superblend karışımları: kahvaltıdan atıştırmalığa fikirler',
    metaTitle: 'Superblend karışım kullanım fikirleri',
    metaDescription:
      'Arı sütü, polen ve ham bal içeren Superblend ürünlerini kahvaltı ve tariflerde nasıl kullanabilirsiniz? Alerji uyarıları dahil.',
    excerpt:
      'Superblend 3 ve 5 için pratik sunum önerileri. Gıda takviyesi değil; lezzet ve çeşitlilik odaklı mutfak fikirleri.',
    publishedAt: '2026-12-06',
    category: 'Tarif',
    coverImage: '/blog/superblend-kullanim-cover.webp',
    coverImageAlt: 'Superblend ürün grubu — mağaza görseli',
    coverCaption: 'Fotoğraf: Dr. Şenol Shop',
    relatedSlugs: ['ham-bal-cesitleri-turkiye-rehberi', 'goldylium-yilbasi-hediye-rehberi'],
    sections: [
      {
        paragraphs: [
          'Superblend serisi, arı sütü, polen, propolis veya arı ekmeği gibi bileşenlerin ham bal ile aynı kavanozda sunulduğu karışımlardır. [[Superblend 3|/urun/superblend-3]] üç, [[Superblend 5|/urun/superblend-5]] beş temel arı ürününü bir araya getirir. Bu yazı enerji, bağışıklık veya hastalık tedavisi vaadi vermez; ürünü sofraya taşıyan basit fikirler içerir.',
          'Polen ve arı sütü alerjisi olanlar, hamilelik veya kronik ilaç kullanımı durumlarında doktoruna danışmalıdır. Çocuklar için yaş sınırı ve miktar aile hekimiyle netleştirilmelidir.',
        ],
      },
      {
        heading: 'Kahvaltı sunumu',
        paragraphs: [
          'Yoğurt kasesine bir çay kaşığı Superblend ekleyip ceviz ve taze meyveyle karıştırabilirsiniz. Sıcak ekmek üzerine ince tabaka sürüp üzerine peynir veya labne ile dengeleyebilirsiniz; arı ürünlerinin baskın tadı böyle yumuşar.',
          'Sıcak içeceğe doğrudan kaynamış suyla eklemek yerine, içecek ılındığında karıştırmak aromayı korur. Bal bazlı olduğu için çok yüksek ısı enzim kaybına yol açar.',
        ],
        image: {
          src: '/blog/superblend-karisim-nasil-kullanilir/inline-kahvalti-yogurt-superblend_1600x1067.webp',
          alt: 'Superblend 5 kavanozu yanında ceviz ve muzlu yoğurt kasesi, tam tahıllı ekmek ve kuruyemiş, sabah ışığında ahşap masa',
          caption: 'Fotoğraf: Dr. Şenol Shop',
        },
      },
      {
        heading: 'Atıştırmalık ve spor çantası',
        paragraphs: [
          'Hindistan cevizi yağı ve yulafla küçük top yapıp buzdolabında sertleştirebilirsiniz. Porsiyon kontrolü için tek lokmalık boyut hedefleyin; kavanoz başına önerilen günlük miktar etikette ve ürün açıklamasında yer alır.',
          '[[Signature Collection 6\'lı set|/urun/signature-collection-6-in-1]] ile birden fazla karışımı denemek isteyenler için set avantajı ürün sayfasında anlatılır.',
        ],
      },
      {
        heading: 'Diğer ürünlerle eşleştirme',
        paragraphs: [
          'Sade aroma isteyenler karışımdan önce veya sonra [[Süzme Çiçek Balı|/urun/cicek-bali]] ile tat profilini karşılaştırabilir. Kestane sevenler [[Vitalis Chestnut+|/urun/vitalis-chestnut]] hattına bakabilir; bu ürünler farklı formülasyonlardır.',
          'Superblend kategorisine [[koleksiyon|/koleksiyon]] üzerinden veya [[Superblend kategori başlığı|/kategori/ari-urunleri-karisimlar]] altından ulaşabilirsiniz.',
        ],
      },
      {
        heading: 'Saklama',
        paragraphs: [
          'Karışımları da serin, karanlık ve kapalı tutun. Arı sütü hassas olduğundan uzun süre araç torpidosu gibi sıcak ortamlarda taşımayın. Ayrıntılı bal saklama için [[bal saklama yazımıza|/blog/bal-saklama-kristallesme-rehberi]] bakın.',
        ],
      },
    ],
    faq: [
      {
        question: 'Superblend gıda takviyesi mi?',
        answer:
          'Ürünler gıda kategorisinde satılır. Takviye etiketi ve iddialar ürünün resmi tanımına göre etiketten okunmalıdır; bu yazı tıbbi kullanım önermez. Soğuk zincir veya özel saklama gereksinimi ambalaj üzerinde belirtilmişse aynen uygulanmalıdır.',
      },
      {
        question: 'Günde ne kadar?',
        answer:
          'Üretici önerisi ürün sayfası ve ambalajdadır. Kendiniz belirlemek yerine etiket miktarını ve varsa doktor görüşünü esas alın. Birden fazla arı ürününü aynı öğünde birleştiriyorsanız toplam şeker ve alerjen yükünü göz önünde bulundurun.',
      },
      {
        question: '6\'lı set ile tekil kavanoz farkı?',
        answer:
          'Set, altı farklı ürünü tek pakette sunar; fiyat avantajı ürün sayfasında gösterilir. Kampanya döneminde set fiyatları ayrı hesaplanır.',
      },
    ],
  },
  {
    slug: 'goldylium-yilbasi-hediye-rehberi',
    title: 'Goldylium ile Yeni Yıl hediyesi seçimi',
    metaTitle: 'Goldylium Yeni Yıl hediye rehberi',
    metaDescription:
      'Bal ve arı ürünleriyle birlikte Goldylium parfüm hediye fikirleri. Koku aileleri, paketleme ve yılbaşı seçkisi.',
    excerpt:
      'Yeni Yıl için bal kutusu mu, Goldylium parfüm mü? Birlikte sunulan hediye fikirleri ve mağaza seçkisi.',
    publishedAt: '2026-12-06',
    category: 'Hediye',
    coverImage: '/blog/goldylium-yilbasi-hediye-rehberi/cover-goldylium-yilbasi-hediye_1600x900.webp',
    coverImageAlt:
      'Krem saten üzerinde iki Goldylium parfüm şişesi, açık hediye kutusu, altın kurdele, çam dalı ve ışıklı yılbaşı atmosferi',
    coverCaption: 'Fotoğraf: Dr. Şenol Shop',
    relatedSlugs: ['superblend-karisim-nasil-kullanilir', 'ham-bal-cesitleri-turkiye-rehberi'],
    sections: [
      {
        paragraphs: [
          'Yılbaşı hediyesinde ikisi bir arada düşünülür: sofraya giden bir lezzet ve kutuda kalacak bir koku. Dr. Şenol Shop\'ta bal ve Superblend ürünleri Saitabat hasadından, Goldylium çizgisi ise ayrı bir kozmetik koleksiyonu olarak [[Goldylium sayfasında|/goldylium]] sunulur. Bu rehber, birlikte paketleme fikirleri verir; parfümün kalıcılık veya "şifa" iddiası yapmaz.',
        ],
      },
      {
        heading: 'Koku ailesi nasıl seçilir?',
        paragraphs: [
          'Hafif ve çiçeksi çizgiyi sevenlere narenciye veya floral notalar; daha sıcak amber-vanilya tarafını sevenlere oriental kokular önerilebilir. [[Sands of Fire erkek parfümü|/urun/sands-of-fire-erkek-parfumu-50-ml]] ürün sayfasındaki nota piramidine bakarak hediye alacağınız kişinin gündelik stiline uyup uymadığını kontrol edin.',
          'Bilmiyorsanız küçük hacim veya discovery set tarzı seçenekler (stokta varsa) daha güvenlidir. Mağaza stoklarını [[Goldylium kataloğu|/goldylium]] üzerinden güncel olarak görürsünüz.',
        ],
        image: {
          src: '/blog/goldylium-yilbasi-hediye-rehberi/inline-koku-ailesi-malzemeler_1600x1067.webp',
          alt: 'Dört Goldylium parfüm şişesi ahşap tahtada; önlerinde portakal kabuğu, tarçın ve anason, safran ve amber/odun parçaları',
          caption: 'Fotoğraf: Dr. Şenol Shop',
        },
      },
      {
        heading: 'Bal + parfüm hediye kutusu',
        paragraphs: [
          'Çiçek balı ve küçük bir Goldylium şişesini aynı kutuda sunmak, "köyden laboratuvara" marka hikâyesini anlatır. Yılbaşı döneminde vitrindeki [[Yeni Yıl seçkisi|/koleksiyon]] ve kampanya şeridini kontrol edin; set ürünleri ayrı fiyatlandırılabilir.',
          'Gıda ve kozmetik aynı paketteyse alerji uyarılarını kart üzerinde belirtin. Bal ürünlerinde polen ve arı ürünü alerjisi olanlar dikkatli olmalıdır.',
        ],
      },
      {
        heading: 'Paketleme ve kargo',
        paragraphs: [
          'Cam kavanozlar için darbelere karşı koruma şarttır. Mağazamız gönderim politikası [[kargo ve teslimat|/kargo-teslimat]] sayfasında özetlenir. Parfüm uçak bagajı kuralları taşıma sırasında geçerlidir; yurt dışı hediye gönderirken güncel gümrük kurallarını kontrol edin.',
        ],
      },
      {
        heading: 'Yılbaşı sonrası devam',
        paragraphs: [
          'Hediye alan kişiye balın saklama notunu [[bal saklama rehberi|/blog/bal-saklama-kristallesme-rehberi]] linkiyle paylaşabilirsiniz. Bal çeşitlerini anlamak için [[ham bal rehberine|/blog/ham-bal-cesitleri-turkiye-rehberi]] yönlendirin.',
          'Sorularınız için [[iletişim|/iletisim]] kanalımız açıktır.',
        ],
      },
    ],
    faq: [
      {
        question: 'Parfüm iade edilebilir mi?',
        answer:
          'Kozmetik ürünlerde hijyen nedeniyle açılmış ürün iadesi sınırlıdır. Güncel koşullar iade ve değişim sayfasında yazar. Mührü açılmamış ürünlerde süre ve ambalaj koşulları farklı uygulanabilir; sipariş öncesi siteyi okuyun.',
      },
      {
        question: 'Goldylium vegan mı?',
        answer:
          'Bileşen listesi her ürünün sayfasında ve ambalajındadır. Genel vegan iddiası yerine ilgili SKU etiketini okuyun.',
      },
      {
        question: 'Yılbaşı kampanyası balda geçerli mi?',
        answer:
          'Kampanya kuralları dönemsel olarak değişir; set ve bundle ürünler ayrı hesaplanabilir. Ödeme öncesi sepet toplamını kontrol edin. Parfüm ve bal aynı sepette olsa bile indirim satırları ürün grubuna göre ayrı görünebilir.',
      },
    ],
  },
]