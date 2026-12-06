import type { BlogSection } from './types'

/** SEO kelime hedefi için ek bölümler (slug → ek sections) */
export const SEO_POST_EXTRA_SECTIONS: Record<string, BlogSection[]> = {
  'ham-bal-cesitleri-turkiye-rehberi': [
    {
      heading: 'Mevsim ve hasat kuşağı',
      paragraphs: [
        'İlkbahar erken çiçeklenmesi ile sonbahar son nektar toplama arasında balın tadı değişir. Erken hasat balları genelde daha açık renkli ve akışkandır; yaz sonu çiçek yoğunluğu aromayı derinleştirebilir. Kestane hasadı çoğu yıl yaz sonu ve erken sonbahara denk gelir. Bu yüzden aynı markanın "2025 ilkbahar" ve "2025 yaz sonu" lotları yan yana gelse bile körü körüne aynı beklenmemelidir.',
        'Saitabat gibi rakımı yüksek köylerde gece-gündüz sıcaklık farkı nektar konsantrasyonunu etkiler. [[Saitabat Köyü|/saitabat-koyu]] sayfasında anlatılan flora, çeşit çeşitliğinin nedenini verir: tek tip fabrika balı yerine mevsimlik partiler görürsünüz. Hasat kodu veya lot numarası etikette yazıyorsa saklayın; olası bir geri bildirimde üreticiyle konuşmak kolaylaşır.',
        'Mevsimsel seçki arayanlar kampanya döneminde vitrine bakan [[koleksiyon|/koleksiyon]] sayfasını takip edebilir. Stok tükendiğinde aynı çeşit adı bir sonraki hasat yılında geri gelir; bu, küçük ölçekli üretimin doğal sonucudur.',
      ],
    },
    {
      heading: 'Alışverişte kısa kontrol listesi',
      paragraphs: [
        'Üretici/ithalatçı bilgisi, adres ve iletişim kanalı net mi? Lot veya parti kodu var mı? İçindekiler kısmında bal dışında şeker veya şurup listeleniyor mu? Gramaj ve fiyat oranı diğer ham bal ürünleriyle kıyaslandığında aşırı sapma var mı? Mümkünse analiz belgesine link veya QR var mı?',
        'Bu liste %100 sahtelik ayıklamaz ama bilinçli bir ilk eleme sağlar. İkinci adım her zaman [[gerçek bal rehberi|/blog/gercek-bal-nasil-anlasilir-laboratuvar]] ve ürün sayfasındaki laboratuvar bağlantısıdır. Üçüncü adım ise saklama: doğru koşulda muhafaza edilen bal, aromasını daha uzun korur; [[bal saklama|/blog/bal-saklama-kristallesme-rehberi]] yazısına bakın.',
        'Çocuklu hanelerde alerji öyküsü varsa polen ve arı ürünü içeren karışımlara geçmeden önce pediatrist görüşü alın. Saf çiçek balı da alerji riskini sıfırlamaz; bu genel gıda güvenliği uyarısıdır.',
      ],
    },
    {
      heading: 'Mutfakta çeşit eşleştirme',
      paragraphs: [
        'Çiçek balını ılık süt, labne veya yulaf lapası ile kullanmak hafif tatı öne çıkarır. Kestane balını pekmez kıvamında koyu çay veya sade yoğurtla denemek aromayı dengeler. Karışım ballarda baharatlı tariflerde küçük miktar yeterli olabilir; tarif şeker miktarını buna göre azaltın.',
        'Pastacılıkta bal nem ve asiditeyi değiştirir; kek formulünüzde sıvıyı biraz düşürmeniz gerekebilir. Karamelize tat için fırında değil, tencerede kontrollü ısı daha güvenlidir. Ham balı kaynatmak hem aromayı hem enzim panelini olumsuz etkiler; [[bilim yaklaşımımız|/bilim-yaklasimimiz]] sayfası neden pastörize etmediğimizi üretim tarafında açıklar.',
        'Hediye paketinde iki küçük çeşit (çiçek + kestane) alıcıya karşılaştırma imkânı verir. Yılbaşı döneminde [[Goldylium hediye rehberi|/blog/goldylium-yilbasi-hediye-rehberi]] ile birlikte düşünmek markanın iki yüzünü (gıda ve koku) bir arada anlatır.',
      ],
    },
    {
      heading: 'Sık sorulan çeşit soruları',
      paragraphs: [
        'Çam balı, yükseltideki çam ormanlarında toplanan nektardan gelir; rengi açıktır ve bazı üreticilerde hafif reçine notası duyulur. Anzer balı gibi coğrafi işaretli ürünler farklı bir fiyat ve doğrulama ister; genel çiçek veya kestane seçiminde polen raporu yine en güvenilir kaynaktır.',
        'Organik sertifika arıyorsanız belgenin numarasını üreticiden isteyin. Sertifikasız "doğal" iddiası tek başına yeterli değildir. Ham bal tercihiniz varsa pastörize ibaresi olmayan ve süzüm sıcaklığını anlatan üreticileri tercih edin.',
      ],
    },
  ],
  'gercek-bal-nasil-anlasilir-laboratuvar': [
    {
      heading: 'Türkiye\'de denetim ve tüketici alışkanlığı',
      paragraphs: [
        'Gıda denetimleri ve piyasa gözetimi üreticiden perakendeciye kadar zinciri kapsar. Buna rağmen tüketici çoğu zaman yalnızca fiyata bakarak karar verir. Oysa bal, küçük hacme yüksek emek ürünüdür; süzüm, taşıma, analiz ve cam ambalaj maliyeti vardır. Şüpheli derecede ucuz kavanozlarda etiket ve belgeyi iki kez kontrol etmek akıllıcadır.',
        'Son yıllarda sosyal medyada yayılan "evde saflık testi" videoları hızlı cevap vaat eder. Laboratuvar ise günler sürer ve ücretlidir; ama sonuç gümrük veya resmi denetimde referans alınabilir. Evde yapılan deneyler hiçbir zaman resmi saflık raporunun yerini tutmaz.',
        'Dr. Şenol Shop modelinde şeffaflık, raporu paylaşmak ve lotu kapatmak üzerine kuruludur. Siz de başka markalardan alışveriş yaparken aynı soruları sorabilirsiniz: Lot numaramın raporu nerede?',
      ],
    },
    {
      heading: 'Sık görülen pazarlama cümleleri',
      paragraphs: [
        '"Dağ balı" ifadesi tek başına botanik tanım değildir; rakım ve flora belirtilmelidir. "Organik" iddiası sertifikasız kullanılamaz. "Propolis katkılı" bal ile saf bal farklı ürün sınıflarıdır. "Şifa kaynağı" veya "tedavi edici" ifadeleri gıda ve reklam mevzuatında sorunlu olabilir; tüketici olarak bu cümlelere temkinli yaklaşın.',
        'Mağazamız metinlerinde hastalık, bağışıklık güçlendirme veya yerine geçen tedavi anlatılmaz. Ürün sayfaları lezzet, köken ve analiz bağlamında yazılır. Blog yazıları da aynı çizgidedir.',
        'Karar verirken duygusal hikâyeye değil, yazılı kayda güvenin: etiket, fatura, analiz PDF ve iletişim bilgisi.',
      ],
    },
    {
      heading: 'Raporu adım adım okuma',
      paragraphs: [
        'PDF açıldığında önce numune adı ve alındığı tarih ile etiketinizdeki lotu eşleştirin. Sonra nem ve fruktoz/glukoz oranına bakın; aşırı yüksek nem saklama riskini hatırlatır. HMF ve diastaz satırını birlikte okuyun; biri ısı geçmişi, diğeri enzim hikâyesi anlatır.',
        'Polen tablosunda yüzde dağılımına bakın; baskın tür etiketle uyumlu olmalıdır. Son olarak raporun imza ve laboratuvar akreditasyon bilgisini kontrol edin. TÜRKAK logosu veya uluslararası eşdeğerlik notu arayın.',
        'Okumakta zorlanırsanız [[bal analizi nasıl okunur|/blog/bal-analizi-nasil-okunur]] taslağı veya [[prolin notu|/blog/laboratuvar-prolin-olcumu]] yazısı özet tablo sunar. Gerekirse [[iletişim|/iletisim]] üzerinden lot numaranızı iletip açıklama isteyebilirsiniz.',
      ],
    },
    {
      heading: 'Online alışverişte ekstra dikkat',
      paragraphs: [
        'Pazaryeri listelerinde çoklu satıcı vardır; aynı fotoğraf farklı kaynaktan ürüne bağlanabilir. Mümkünse üretici sitesinden veya yetkili mağazadan alın. Kargo sırasında ısı şoku bal kalitesini etkiler; yaz aylarında kapıda güneşte bekletmeyin.',
        'İade politikasını okuyun; açılmış gıda iadesi sınırlıdır. Kırık cam riskine karşı teslimat kutusunu açılışta fotoğraflayın.',
        'Sürdürülebilir alışveriş, tanıdığınız üreticiyle uzun dönem ilişki kurmaktan geçer; lot takibi bu ilişkiyi kolaylaştırır.',
      ],
    },
    {
      heading: 'Tüketici şikâyeti ve geri bildirim',
      paragraphs: [
        'Şüpheli ürünü belediye gıda hattına veya Tüketici Hakem Heyeti sürecine taşıyabilirsiniz; yanınızda fatura, etiket fotoğrafı ve varsa laboratuvar çıktısı bulundurun. Üretici ile önce doğrudan iletişim çoğu zaman lot değişimi veya açıklama ile sonuçlanır.',
        'Dr. Şenol Shop müşteri hizmetleri kanalı üzerinden lot numarası paylaşarak soru sorabilirsiniz. Bu yazı hukuki danışmanlık değildir; resmi başvuru yolları için güncel mevzuata bakın.',
        'Güvenilir üretici, şeffaf cevap verir veya raporu yeniler. Cevap alamıyorsanız bir sonraki alışverişte farklı kaynak denemek makul bir tercihtir.',
      ],
    },
    {
      heading: 'Mağaza içi ve açık tezgaht bal',
      paragraphs: [
        'Market köşesindeki açık kovadan satılan ballarda hijyen, nem ve menşei takibi zorlaşır. Kavanozlu, kapaklı ve mühürlü ürün, evde saklarken de daha az risk taşır. Açık tezgahta uzun süre duran bal güneş ve havalandırma ile oynar; analiz raporu olmayan üründe bu değişim görünmez.',
        'Tadım standında sunulan örnekler paylaşımlı kaşıkla veriliyorsa hijyen tercihinize göre değerlendirin. Satın aldıktan sonra eve gidince kapağı kontrol edin; mühür bozuksa üreticiye dönün.',
        'Türkiye\'de bal ticareti hızlı büyüdükçe ambalaj tasarımı da değişti: cam ağırlığı, kraft kutu ve lot QR kodu artık daha yaygın. QR okutunca analize giden markalarda süreç şeffaflaşır; kod yoksa en azından web sitesindeki analizler menüsünü kontrol edin.',
        'Bal satın alırken fatura veya e-arşiv saklamak, olası şikâyet durumunda lot eşleşmesini kolaylaştırır; bu öneri hukuki hakların korunması içindir, yatırım tavsiyesi değildir.',
      ],
    },
  ],
  'bal-saklama-kristallesme-rehberi': [
    {
      heading: 'Kristal dokuyu yavaşlatma',
      paragraphs: [
        'Kristalleşmeyi tamamen engellemek genelde mümkün değildir; hızını yavaşlatmak mümkündür. Glikoz su oranı yüksek ballar daha çabuk katılaşır. Kavanozu nadiren açmak, kapak contasını temiz tutmak ve metal kaşık yerine tahta kullanmak nem girişini azaltır.',
        'Bazı üreticiler süzüm öncesi hafif ısı uygular; bu ürün başlangıçta akışkan kalabilir ama zamanla yine kristalleşir. Pastörize edilmiş sanayi balları uzun süre sıvı kalabilir; bu, işlem görmüş ürünün tipik özelliğidir, "daha iyi" olduğu anlamına gelmez.',
        'Ham bal tercih ediyorsanız kristalleşmeyi ürünün doğal hareketleri olarak görmek gerekir.',
      ],
    },
    {
      heading: 'Büyük kavanoz ve aile kullanımı',
      paragraphs: [
        '850 gram ve üzeri ambalajlarda kavanozu mutfağın en sıcak köşesine koymayın. Kullanım sıklığınıza göre küçük bir cam kavanoza günlük alıp büyük kavanozu daha seyrek açmak aromayı korur.',
        'Ailede birden fazla çeşit bal varsa kapakları renk bandı ile işaretleyin; kestane ile çiçek karışması tadı bozar. Son kullanma tarihini kapağa küçük etiketle yazmak pratik bir alışkanlıktır.',
        'Yeni aldığınız ürünü bitirmeden eski açık kavanozu tüketmeye öncelik verin.',
      ],
    },
    {
      heading: 'Fermentasyon belirtileri',
      paragraphs: [
        'Normal kristal dışında köpük, egzotik koku veya kapak şişmesi fermentasyon işaretidir. Bu durumda tüketmeyin. Üreticiye lot fotoğrafı ile ulaşın. Nem oranı yüksek partilerde bu risk artar; laboratuvar nem satırı bunu önceden gösterir.',
        'Bal içine meyve veya ıslak kaşık batırmak mikroorganizma taşır; özellikle yazın saklama süresini kısaltır.',
        'Güvenli tüketim için temiz kaşık ve kapalı saklama temel kuraldır.',
      ],
    },
    {
      heading: 'Saitabat ürünleri için not',
      paragraphs: [
        'Mağazamızdan aldığınız ham ballar pastörize edilmez; kristalleşme beklenen bir süreçtir. Lot analizinde nem değeri paylaşıldığında, evdeki saklama önerilerini buna göre sıkılaştırabilirsiniz.',
        'Çeşit farklarını hatırlamak için [[ham bal rehberi|/blog/ham-bal-cesitleri-turkiye-rehberi]] yazısına dönün. Güven ve analiz için [[gerçek bal yazısı|/blog/gercek-bal-nasil-anlasilir-laboratuvar]] ile birlikte okuyun.',
      ],
    },
    {
      heading: 'Ev ortamı ve hijyen',
      paragraphs: [
        'Bal kavanozunu bulaşık makinesinde yıkarken kapağın contasını kontrol edin; eskimiş conta nem alır. Kavanozu başka gıdaların yanında güçlü kokulu peynir veya salamura ile saklamak arı ürününün aromasını değiştirebilir.',
        'Otel veya tatil evinde küçük cam kavanoz kullanmak pratiktir. Oda sıcaklığı yüksekse klimasız ortamda uzun süre bırakmayın.',
        'Bal örneklerini küçük kaşıkla tadarken çapraz kontaminasyona dikkat edin; özellikle çok bileşenli karışımlarda bu daha önemlidir.',
      ],
    },
    {
      heading: 'Dondurucu ve uzun süreli arşiv',
      paragraphs: [
        'Balı dondurucuda saklamak nadiren gerekir; hacim genişler ve kristal yapı değişir. Çok nadir durumlarda (taşınma vb.) hava almayan kap ile kısa süreli kullanılabilir; çözüldükten sonra tekrar dondurmak önerilmez.',
        'Arşivleme için serin kiler daha uygun. Etiket üzerindeki yılı not etmek, eski ve yeni kavanozu karıştırmamayı sağlar.',
        'Bal reçeli veya şuruba evde dönüştürmek farklı bir üründür; ham balı kaynatıp kavanoz kapatmak üretici garantisini ve analiz eşleşmesini bozabilir.',
      ],
    },
    {
      heading: 'Restoran ve küçük işletme notu',
      paragraphs: [
        'Kafe veya butik otelde kahvaltı bufesinde küçük porsiyon şişeleri tek kullanımlık hijyen sağlar. Büyük kavanozu masada açık bırakmak hem düzenleyici hem müşteri sağlığı açısından risklidir. Fotoğraf çekimi veya sosyal medya için ürünü güneş altında uzun süre bırakmak renk değişimine yol açar; çekim sonrası ürünü tüketmeyebilirsiniz.',
      ],
    },
    {
      heading: 'Taşıma ve hediye paketi',
      paragraphs: [
        'Balı araba torpidosunda veya güneş alan cam balkonda haftalarca bırakmak aromayı düşürür. Kısa süreli taşımada karton kutu ve balonlu naylon kırılma riskini azaltır.',
        'Hediye paketinde dikey duran kavanoz, kargo sırasında daha az sızdırır. Kurdele ve kağıt dış kabuğu; gerçek güvenlik mühürlü kapaktır.',
        'Yaz aylarında sipariş verirken hava sıcaklığını düşünün; mümkünse gölgeli teslimat saati isteyin veya kısa sürede teslim alın.',
        'Açıldıktan sonra kavanozu serin dolaba almak yazın makul olabilir; kristalleşme hızlanır ama güvenlik açısından bazı haneler bu tercihi yapar. [[Gerçek bal rehberi|/blog/gercek-bal-nasil-anlasilir-laboratuvar]] lot doğrulaması için faydalıdır.',
        'Cam kavanozu cam şişe geri dönüşüme verirken kapağı ayırın. Bal artığı olan kavanozu sıcak su ile durulamak yeterlidir; deterjan kalıntısı sonraki gıda için istenmez. Kırık camı güvenli şekilde paketleyin.',
        'Balı pekmez kıvamına kadar kaynatıp başka ürün elde etmek farklı bir gıdadır; ham bal satın alma amacınız bozulur ve evde ısı kontrolü endüstriyel kaliteyi taklit etmez.',
        'Petek bal kullanıyorsanız peteği saklama koşulu farklıdır; oda sıcaklığında kuruyabilir. Süzme bal için bu rehberdeki cam kavanoz kuralları geçerlidir.',
      ],
    },
  ],
  'superblend-karisim-nasil-kullanilir': [
    {
      heading: 'İçerik etiketi okuma',
      paragraphs: [
        'Superblend kavanozunda bileşenler ağırlık sırasına göre listelenir. Arı sütü oranı, polen partikül boyutu ve balın menşei farklı ürünlerde değişir. Alerji yapan bileşen genellikle polen veya arı sütüdür; daha önce reaksiyon yaşadıysanız doktorunuza danışın.',
        'Ürün gıda kategorisindedir; ilaç veya takviye gibi kullanılmamalıdır. Günlük önerilen miktar ambalaj üzerinde yazıyorsa aşmayın.',
        '[[Superblend 5|/urun/superblend-5]] gibi çok bileşenli formüllerde tadın yoğun olduğunu unutmayın; küçük porsiyonla başlayın.',
      ],
    },
    {
      heading: 'Tarif: yoğurt kasesi ve smoothie',
      paragraphs: [
        '200 g süzme yoğurt, bir çay kaşığı Superblend, bir avuç çilek ve bir tutam tarçın karışımı kahvaltı kasesi olur. Blender kullanacaksanız bal bazlı karışımı en son ve kısa süre çırpın.',
        'Protein hedefleyen tariflerde yumurta veya toz protein ekleyebilirsiniz; balın şeker içeriğini hesaba katın. Diyabet veya insülin direnci olanlar beslenme uzmanına danışmalıdır; bu yazı tıbbi plan sunmaz.',
        'Çocuklar için porsiyon küçültülmeli ve okul öncesi yaş grubunda hekim onayı önerilir.',
      ],
    },
    {
      heading: 'Ofis ve seyahat',
      paragraphs: [
        'Tek porsiyonluk mini kavanozlara bölerek taşıyabilirsiniz; cam kırılgan olduğundan çantada koruyucu kılıf kullanın. Uçakta sıvı limitleri için hacme dikkat edin.',
        'Sıcak araç içinde gün boyu bırakmak arı sütü içeren karışımlar için uygun değildir. Ofis buzdolabında saklamak daha iyidir.',
        'Seyahat dönüşünde kapağı kontrol edin; sızan ürünü tüketmeyin.',
      ],
    },
    {
      heading: 'Set ve hediye',
      paragraphs: [
        '[[Signature Collection|/urun/signature-collection-6-in-1]] seti, birden fazla Superblend ve bal çeşidini denemek isteyenlere uygundur. Yılbaşı hediyesinde bal ile birlikte [[Goldylium rehberi|/blog/goldylium-yilbasi-hediye-rehberi]] fikir verir.',
        'Set alırken kampanya koşullarını sepet özetinde okuyun; bundle fiyatları ayrı hesaplanabilir.',
      ],
    },
    {
      heading: 'Misafir sofrası ve sunum',
      paragraphs: [
        'Misafir kahvaltısında Superblend’i küçük seramik kaplarda, yanında sade çiçek balı ile sunmak karşılaştırma imkânı verir. Her kapta bir çay kaşığı yeterli olur; artan ürünü kavanoza geri koyarken temiz kaşık kullanın.',
        'Çay saatlerinde kuru meyve ve bitter çikolata ile eşleştirmek tadı dengeler. Çok sıcak içeceğe doğrudan dökmek yerine ılık aşamada karıştırmak ürün dokusunu korur.',
        'Çocuklu davetlerde alerji listesini önceden sorun; polen içeren karışımları etiketleyerek masaya koyun.',
      ],
    },
    {
      heading: 'İlk kez deneyenler için',
      paragraphs: [
        'Daha önce arı sütü veya polen tatmadıysanız yarım çay kaşığı ile başlayın; birkaç gün aynı miktarı koruyun. Anormal kızarıklık veya nefes darlığında kullanımı bırakın ve sağlık kuruluşuna başvurun.',
        'İlaç kullanıyorsanız etkileşim riski için hekiminize danışın; bu blog tıbbi danışmanlık vermez.',
        'Superblend sonrasında ağızda hafif baharatlı bir kalıcılık normal olabilir; su içmek yeterlidir.',
      ],
    },
    {
      heading: 'Mevsimsel kullanım',
      paragraphs: [
        'Kış aylarında kahvaltıya ekleme alışkanlığı yaygındır; yazın ise soğuk yoğurt kasesi tercih edilir. Ürünü araçta veya plaj çantasında güneşe maruz bırakmayın.',
        'Ramazan veya oruç sonrası iftar sofrasında küçük porsiyon tatlı yerine kullanılabilir; şeker miktarını hesaba katın.',
      ],
    },
    {
      heading: 'Beslenme uzmanı ve sporcu notu',
      paragraphs: [
        'Sporcu beslenmesinde bal karbonhidrat kaynağı olarak görülebilir; Superblend ek bileşenler içerdiğinden tek bileşenli çiçek balı ile aynı plana oturtulmamalıdır. Diyetisyen hazırlamadığı takdirde yoğun antrenman günü dışında büyük porsiyon önerilmez.',
        'Vegan beslenme polen ve arı sütü nedeniyle Superblend ürünlerine uygun olmayabilir; etiket maddelerini okuyun.',
        'Hamilelik döneminde arı ürünleri konusunda hekim görüşü alın; bu içerik tıbbi onay yerine geçmez.',
        'Üniversite öğrencisi veya ofis çalışanı için pratik kullanım: tek porsiyonluk cam kavanoz ve çay kaşığı; öğle arasında hızlı atıştırmalık olarak planlanabilir.',
        'Kavanoz bitince cam geri dönüşüme uygun ise yıkayıp bahçe saksısı veya kalem tutacağı olarak da kullanabilirsiniz; etiket yapıştırıcısını tamamen çıkarmak için ılık su yeterlidir.',
      ],
    },
    {
      heading: 'Fiyat ve kampanya dönemi',
      paragraphs: [
        'Yılbaşı öncesi Superblend ve bal ürünlerinde kampanya şeridi görülebilir; sepet toplamı bundle ürünlerde farklı hesaplanır. Ödeme öncesi indirim satırını okuyun.',
        'Hediye paketinde birden fazla Superblend alırken son kullanma tarihlerini karşılaştırın; önce açılması gereken kavanoza not düşün.',
        'Aynı sofrada hem saf çiçek balı hem Superblend sunuyorsanız alerji uyarısını küçük bir kartla belirtin; misafir hangi kaptan ne aldığını bilsin.',
        'İlk alışverişte tek kavanoz, ikinci alışverişte farklı numaralı Superblend denemek (3 ve 5) tadı karşılaştırmanızı sağlar; aynı gün büyük porsiyon tüketmeyin.',
        'Kahve veya espresso ile birlikte tüketimde acı nota baskın gelebilir; yanına sade su veya süt eşlik etmek tadı yumuşatır.',
        'Spor salonu çantasında taşıyorsanız kapak contası gevşemesin diye kavanozu dikey değil yatay, peçete arasında sabitleyin; sızıntı diğer eşyaları yapışkan yapar.',
      ],
    },
  ],
  'goldylium-yilbasi-hediye-rehberi': [
    {
      heading: 'Bütçeye göre üç kademe',
      paragraphs: [
        'Ekonomik hediye: tek çiçek balı kavanozu + el yazısı kart. Orta kademe: Superblend veya iki çeşit bal seti. Üst kademe: Goldylium parfüm ve bal kutusunun bir arada sunulduğu premium paket. Her kademede ambalaj kalitesi ve not kartı deneyimi değişir.',
        'Fiyat karşılaştırması yaparken gramaj ve lot belgesi olan ürünleri kıyaslayın. Sadece şişe hacmi büyük diye seçim yapmayın.',
        'Kurumsal hediyelerde alerji uyarısı ve firma logosu için [[iletişim|/iletisim]] üzerinden ön sipariş konuşabilirsiniz.',
      ],
    },
    {
      heading: 'Koku notlarını okumak',
      paragraphs: [
        'Parfüm piramidinde üst, orta ve dip nota katmanları vardır. Üst nota ilk 15–30 dakikada hissedilir; orta nota kalp; dip nota ise kalıcılık sağlar. Hediye alırken alıcının günlük kıyafet stiline göre ağır veya hafif koku seçin.',
        'Goldylium ürün sayfalarında bu piramit metin olarak verilir. Örneğin baharatlı ve tatlı bir çizgi ofis ortamında fazla baskın gelebilir; hafta sonu kullanımına daha uygun olabilir.',
        'Koku körleşmesi yaşamamak için mağazada en fazla üç örnek test edin.',
      ],
    },
    {
      heading: 'Yeni Yıl vitrini ve seçki',
      paragraphs: [
        'Yılbaşı döneminde ana sayfada kampanya şeridi ve seçki bölümü görünür. Bal ürünleri ile Goldylium farklı kategorilerde olsa da aynı sepete eklenebilir; kargo tek pakette gidebilir.',
        '[[Koleksiyon|/koleksiyon]] sayfasından stok durumunu kontrol edin. Tükenen ürünlerde haber bülteni aboneliği (footer) yeni hasat duyuruları için kullanılabilir.',
        'Hediye alıcısına bal saklama linki göndermek düşünceli bir dokunuştur: [[bal saklama rehberi|/blog/bal-saklama-kristallesme-rehberi]].',
      ],
    },
    {
      heading: 'Marka hikâyesi kartı',
      paragraphs: [
        'Hediye kutusuna kısa bir kart ekleyin: Saitabat kökeni, laboratuvar analizi ve 1985 tarihi [[hikâye|/hikaye]] sayfasındaki cümlelerle uyumludur. Sağlık veya mucize iddiası yazmayın; köken ve şeffaflık vurgusu yeterlidir.',
        'Alıcı İngilizce tercih ediyorsa site İngilizce arayüzü destekler; blog içerikleri şu an Türkçedir.',
        'Mutlu yıllar dileğinizi kişisel el yazınızla tamamlayın.',
      ],
    },
    {
      heading: 'Son kontrol listesi',
      paragraphs: [
        'Sipariş vermeden önce teslimat tarihini, kargo kesim saatini ve alıcının adresini teyit edin. Yılbaşı haftasında kargo yoğunluğu artar; erken sipariş hediyenin zamanında ulaşmasını kolaylaştırır.',
        'Hediye fişi veya iade kartı eklemek istiyorsanız sipariş notuna yazın. Kozmetik ürünlerde açılmış ambalaj iadesi mümkün olmayabilir; seçimi yaparken alıcının tercihini bildiğinizden emin olun.',
        'Bal ve parfüm bir arada gidecekse kutu içinde bal kavanozunu köpük ile sabitleyin; parfüm şişesi darbelere hassastır. [[Kargo ve teslimat|/kargo-teslimat]] sayfasındaki paketleme standartlarını okuyun.',
      ],
    },
    {
      heading: 'Dijital hediye kartı ve mesaj',
      paragraphs: [
        'Fiziksel teslimat yetişmiyorsa e-posta ile blog bağlantısı ve indirim kodu (kampanya döneminde varsa) gönderilebilir; kişisel notunuzu ekleyin. Dijital mesajda da sağlık veya mucize vaadi kullanmayın.',
        'Alıcıya hangi ürünlerin polen içerdiğini kısaca hatırlatmak düşüncelidir. [[Superblend kullanım|/blog/superblend-karisim-nasil-kullanilir]] ve [[ham bal rehberi|/blog/ham-bal-cesitleri-turkiye-rehberi]] linkleri paketi tamamlar.',
        'Yeni yılda açılacak ilk kavanozun [[saklama rehberine|/blog/bal-saklama-kristallesme-rehberi]] göre muhafaza edilmesi lezzeti korur.',
      ],
    },
    {
      heading: 'Kurumsal ve toplu alım',
      paragraphs: [
        'Ofis hediyesi için aynı ürünü onlarca adet alacaksanız stok ve lot tutarlılığını önceden sorun. Logo baskılı kutu talepleri için iletişim kanalından süre alın; yılbaşı döneminde kapasite dolabilir.',
        'Kurumsal faturada ürün dağılımını netleştirin; bal ve kozmetik farklı vergi ve iade kurallarına tabi olabilir.',
      ],
    },
    {
      heading: 'Sosyal medyada paylaşım',
      paragraphs: [
        'Hediye paketini paylaşırken alıcının adres veya telefon bilgisini görünür bırakmayın. Ürün fotoğrafı çekerken etiket ve lot bilgisini kapatmak isteyebilirsiniz; bu kişisel gizlilik açısından makul bir tercihtir.',
        'Marka etiketinde sağlık cümlesi yazmayın; "köy balı", "laboratuvar onaylı lot" gibi ifadeler yeterlidir. Reklam Kurulu çizgisi gereği hastalık adı geçirilmez.',
        'Yeni yıl kampanyası görselinde stokta olmayan ürün vaadi vermemek için [[koleksiyon|/koleksiyon]] sayfasını paylaşım öncesi kontrol edin.',
        'Alıcı memnuniyet mesajını izin almadan hikâyede paylaşmayın; ekran görüntüsünde kişisel veri bulunmasın.',
        'Influencer iş birliklerinde ücretli reklam ibaresi ve ürün menşei şeffaflığı yasal zorunluluktur; bal ve kozmetik için sağlık iddiası içeren metin kullanılmamalıdır.',
      ],
    },
    {
      heading: 'Çocuk ve gençlere hediye',
      paragraphs: [
        'Çocuklara bal hediye ederken yaş uyarısına uyun; polen içeren karışımları genç yaşa vermeden önce hekim görüşü alın. Parfüm hediyesi için yağ bazlı hassasiyeti olanlara mini tester daha güvenlidir.',
        'Gençler arasında "filler içerik" veya mucize vaadi taşıyan sosyal medya trendlerine kapılmadan, ürün etiketindeki gerçek bileşen listesini okumayı teşvik edin.',
        'Okul etkinliği çekilişlerinde gıda ve parfüm bir arada dağıtılacaksa veli bilgilendirme notu ekleyin; alerjen ve yaş uyarısı yazılı olsun.',
        'Yılbaşı gecesi kutlamasında parfüm uygulandıktan sonra aynı anda yeni açılmış bal tadımı yapılacaksa alerji öyküsü olanlar için ayrı sunum düşünün; koku ve gıda duyusu birbirini etkiler.',
        'Hediye kartına el yazısı kısa bir saklama cümlesi eklemek (serin, karanlık, kapalı) alıcı için faydalıdır; sağlık iddiası içermeden yardımcı olur.',
      ],
    },
  ],
}