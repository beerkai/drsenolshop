# Dr. Şenol Shop • Cursor uygulama brifi

15 Aralık 2026 tarihli mağaza incelemesi · https://drsenol.shop

## Başlamadan

Mevcut repoda çalış. Dal aç, bekleyen kullanıcı değişikliklerini koru. Projenin paket yöneticisini, talimatlarını, route ve bileşenlerini kontrol et. Referans HTML'ler birer görsel prototip. CSS'i ilgili bileşenlere sınırla. Mağazanın sepet, arama, hesap, çerez, analiz ve çeviri kodunu koru. HTML'deki örnek diyalogları, alt geçiş menüsünü ve sabit tutarları üretime taşıma. Dışarıya mesaj, gerçek sipariş, ödeme veya canlı deploy yok.

İlk adımda aşağıdaki canlı belirtileri test ortamında tekrar dene. Mağaza değişmişse güncel davranışa göre test yaz ve çözülmüş işleri atla. Bu rapor ziyaretçi tarafından gözlenebilen sonuçları belgeliyor. Kök nedeni repoda doğrula. Dosya adı varsayma. `data-header-zone`, `favicon-32.png`, `Ayrı ayrı alsanız`, `Kargo 250`, `Yalnızca stoktakiler`, `Bu bölüm boş başlar`, `Bitmesine`, `Alıcı&apos;` ve ilgili çeviri anahtarları iyi başlangıçlar. Ekran kanıtları kanit/ dizininde. Tüm fiyatlar inceleme anına ait test örnekleri.

## PR 1 • P0 • Satın alma öncesi doğruluk

### 1. Ürün ve sepet aynı kargo kuralını kullansın

- /urun/kestane-bali → 850 g seç, kargo satırına kaydır. 2.730 TL için “Kargo 250 TL” görünüyor. Aynı ekrandaki koşul ve sepetteki “Ücretsiz” bununla çelişiyor. /urun/signature-collection-6-in-1 (12.040 TL) özetinde de sabit bedel var. Bkz. kargo850.jpg, kargo850b.jpg, mobil-cart.jpg, bundle.txt.
- Sunucunun kullandığı güncel eşik, teslimat yöntemi, indirim sırası, kupon kuralları ve hesaplama birimiyle aynı sonucu kullan. Özet metnini varyant, adet ve sepet değişiminde güncelle. Mevcut sepet ile yeni seçimi çift sayma. Kesin tutar adrese bağlıysa “Kargo koşullarını gör” bağlantısı göster. Sipariş hesabını veya eşik değerini bu revizyonla değiştirme.
- Kural doğrulanırsa metin “2–4 iş günü · Ücretsiz kargo” veya “2–4 iş günü · Kargo 250 TL”. Kuruş tabanlı sınır testi yap. O günkü örnekte 1.999,99 TL ücretli, 2.000 ve 2.000,01 TL ücretsiz. 355 g × 1 → 1.400 + 250, × 2 → 2.800 + 0. 850 g × 1 → 2.730 + 0. Çam Balı 355 g × 1 → 560 + 250 = 810. Boş sepet, dolu sepet ve kampanyasız senaryoyu da doğrula.

### 2. Altılı paket kıyasını düzelt

- /kategori/signature ve /urun/signature-collection-6-in-1 üzerinde “Ayrı ayrı alsanız 17.200 TL”. O gün aynı altı ürünün ayrı ayrı güncel toplamı da paket gibi 12.040 TL. Ginger & Flora 1.540 + Highland Propolis 1.610 + Superblend 3 1.820 + Superblend 5 2.240 + Vitalis Chestnut+ 2.520 + Wild Saffron Blend 2.310. Matcha bu pakete dahil değil. Kanıt signature390.txt ve bundle.txt.
- Önce bileşen SKU, gramaj, adet ve aynı kullanıcıya geçerli indirimleri doğrula. İndirimli ayrı alım toplamı eksi paket fiyatı sıfırsa ek tasarruf cümlesini gizle. Hesap mümkün değilse “6 kavanoz bir arada” yeterli. Fark pozitifse aynı koşullardaki gerçek farkı göster. Eksik SKU, kur, adet, farklı kampanya ve negatif fark testleri ekle. Eski fiyat ile paket avantajını ayrı hesapla. Mağazanın fiyatlarını, resmi ürün adını veya indirimini değiştirme.

### 3. Arama, yazıldığı gibi de bulsun

- Mobil başlıkta “ari ekmegi” sıfır sonuç, “arı ekmeği” iki sonuç getiriyor. “matcha” çalışıyor. Bkz. arama-ascii.jpg, arama-tr.jpg ve resmatc.jpg.
- Hem indeks hem sorgu için aynı katmanı kullan. Önce tam Türkçe eşleşmeyi koru, ardından Türkçe küçük harf, NFD, birleştirici işaretlerin kaldırılması, ı → i, noktalama ve boşluk normalizasyonu uygula. Orijinal ad ve URL sabit kalsın. Varsa indeks yenilemeyi planla. Asenkron cevaplar eski sorguyla ekranı ezmesin.
- Testler: “ari ekmegi”, “ARI EKMEĞİ” ve “arı ekmeği” ilk sonuç Arı Ekmeği. “cam bali” → Çam Balı, “cicek bali” → Süzme Çiçek Balı, “matcha” → Matcha Blend. Klavye ile seçme, ESC ile geri dönme ve sıfır sonuçtan kategoriye çıkış çalışsın.

## PR 2 • P1 • Mobil satış akışı

### 4. Liste ve sıralama

- /kategori/signature 390 × 844 ekranında sıralama kabı yaklaşık 176 px, içindeki select 30 px. Ürünler ancak y ≈ 594'te başlıyor. Seçili sekmenin metni sağda kırpılıyor. /kategori/bal sayfasında 9 ürün ve Bal Çeşitleri (10) birlikte görünüyor. Stok filtresi etkin. Bkz. cat.jpg, signature390.jpg ve bal390.jpg.
- Önce üst grid'in satır boyunu, stretch, min-height ve padding zincirini incele. Mobilde 44–48 px Filtre ve Sırala yan yana. Stokta durumunu açılıp kapanan etiket yap. Seçili kategori ilk yüklemede görünür olsun. Yatay sırada okun altında kalmasın. URL, geri dönüş ve scroll konumu korunsun.
- Filtreli/toplam ayrımını “10 üründen 9’u stokta” gibi gerçek veriden üret. Başka filtreler de varsa “9 / 10 ürün” ve temizleme eylemi göster. “En Yeni Hasat” sırasını tarih alanı ile doğrula. Veri yoksa gerçek sıralamanın adını kullan. “2026 mahsulü” ve rakım ibaresini yalnızca dayanağı olan ürün grubunda göster.
- Hedef 390 × 844'te ilk satır adı ve fiyatı kaydırmadan okunabilsin. İlk ziyaret ve tercih yapılmış durumları ayrı test et. Marka adında Türkçe otomatik uppercase nedeniyle “SİGNATURE SERİES” görünüyor. Yazımı “Signature Series” olarak koru.

### 5. Hızlı ekle ve ürün detayı

- /kategori/bal içinde Çam Balı “+” doğrudan 355 g ekledi (quick.jpg). İki gramajda “Boy seç” ile fiyat ve stok gösteren küçük panel aç. Tek varyantta tek dokunuşla ekleme kalsın. Butonun erişilebilir adı ürün adını içersin. Seçim iptalinde sepet değişmesin. Çift tıklama bir kez eklensin.
- Liste fiyatını ilgili gramajla bağla. Ürün detayında fiyat, 100 g tutarı, gramaj, ürün görseli, stok, kargo ve sabit alt sepet çubuğu aynı seçime bağlı olsun. Mobilde görsel beyaz alan içinde küçük kalıyor. Önce kaynak görseldeki boşluğu kontrol et, kutu/etiketi kırpmadan kavanozu büyüt. Galeri orijinali ve küçük resmi ayrı boyutlandır.
- Matcha örneği: H1 “Matcha Blend”, alt satır “Matcha ve çiçek balı karışımı · 355 g”. “%98 süzme çiçek balı · %2 saf matcha tozu” bilgisi kısa açıklamada. Katalog adı, SEO adı ve yapılandırılmış veriyi kaybetme. “Bu bölüm boş başlar…” iç notunu kaldır. Onaylanmış yorum yoksa tek satır “Henüz değerlendirme yok.” Yorum politikası ve satın alan kontrolü kalsın.
- İlk ziyarette çerez tercihi 390 px ekranda başlığı veya önemli metni kapatıyor. Seçenekleri eşit erişilebilir tutarak kompaktlaştır, safe-area ve alttaki sabit eylem için yer ayır. Sepet, menü ve arama açıkken odak yalnızca üst katmanda olsun. Kapatınca odağı tetikleyiciye döndür. Onay vermeden isteğe bağlı izleme başlatma.

## PR 3 • P1 • Logo, üst menü ve açılış fotoğrafı

### 6. Gerçek imzayı kullan

- Menü bugün 32 px kare favicon ve yanına dizilmiş marka adı kullanıyor. /icon.svg içinde PNG var. Paketteki assets/brand/drsenol-forest.svg şeffaf vektör imzadır. Açık fonda bunu, koyu fonda drsenol-cream.svg kullan. Gold varyantını koyu zemine ayır. Oranı 392 / 177. Gölge, ikinci marka yazısı veya yeni font ekleme. Favicon ve kare Organization görseli için drsenol-icon.svg ve karşılık gelen PNG ayrı tutuldu. 16/32 px görünümü ayrıca doğrula.
- Tek ana sayfa bağlantısı, erişilebilir isim “Dr. Şenol Shop – Ana sayfa”. Link zaten adlandırılmışsa resim altı boş. Sabit en/boy ile yer ayır. Referansta masaüstü 117 px ve mobil 95 px logo genişliği. Menü yüksekliği 86/63, duyuru 34/30 px. 320 px'te logo 84 px. Arama, hesap ve sepet için yaklaşık 44 px hedef. Hesap bağlantısı mobil çekmeceye de eklensin. Sepet sayacı canlı kalsın.
- Ballar | Arı ürünleri | Signature | Hikâyemiz | Analizler. Mobil menünün boş üst bölümüne imza, altına Hesabım ve Sipariş takibi ekle. Gerçek kategori listesini ve klavye davranışını koru. Sabit alanın yüksekliğini scroll-margin-top hesabına kat.

### 7. Tek görünüm seç, dört alternatifi birden yükleme

- Varsayılan 01-saitabat.html. Masaüstünde /banners/og-default_1200x630.jpg, mobilde dört kavanozlu flora.webp. Düğme /kategori/bal, ikincil /hikaye. Mobilde başlık ve eylem fotoğraftan önce. 390 px'te taslak düğme altı yaklaşık 372 px. Mevcut ilk açılışta ürün fotoğrafı 448 px ve başlık y ≈ 660'ta kalıyor.
- 02-kis.html yılbaşı için. Mağazanın onaylı kampanya takvimi ile etkinleşsin. Yüzde ve sayaç yalnız kampanya verisinden gelsin. Bitişte eski fiyat, sayaç, kampanya görseli, sayfa önbelleği ve JSON-LD birlikte yenilensin. Zaman dilimi, SSR ve istemci saat farkını sınırda dene. Sabit geri sayım veya sunucu verisi olmadan “son gün” ekleme.
- 03-matcha.html ayrı ürün duyurusu. /urun/matcha-blend bağlantısını ve stok durumunu kontrol et. 04-signature.html koleksiyon tanıtımı. Tam boy alternatif açılışları kategori filtresinin üzerine yığma. Gerekirse kategori için yalnız kısa başlık ve ince fotoğraf kullan.
- Fotoğrafı ve HTML metnini ayrı tut. Görüntü oranını koru. Tek H1, tek ana bağlantı. Altındaki üç bağlantı Saitabat, Hikâye, Analizler. İlk ekrandan sonra bal seçkisi, Signature, analizler ve hikâye. Yayına hazır bağlantısı olmayan Goldylium tanıtımını altbilgiye taşıma önerisini marka sahibine göster.
- Hız: Sadece seçilen görsel için doğru srcset/sizes ve yüksek öncelik. Aynı anda desktop ve mobil indirme yok. Hero için küçük katalog thumb kullanma. Mevcut kaynakların doğal çözünürlüğü sınırlı. Orijinal daha büyük dosya varsa onu kullan, küçük dosyayı yapay büyütme. Yeni görsel URL'lerinde erişim ve kırpma kontrolü yap. LCP ≤ 2,5 sn, CLS ≤ 0,1, INP ≤ 200 ms hedefleri için gerçek mobil p75 verisiyle ayrıca doğrulama planla. Bu değerler ölçüm sonucu değildir.

## PR 4 • P1 içerik ve P2 teknik temizlik

- /analizler üzerinde 10.06.2021 tarihli çiçek 4634/21, kestane 4632/21 ve çam 4635/21 belgeleri var. /bilim-yaklasimimiz kapsam uyarısını doğru veriyor. Ürünle ilişki varsa rapor adı, numara ve tarih göster. Parti bağı yoksa “Arşiv raporu · 10.06.2021 · Yalnızca incelenen numune için geçerlidir.” Genel bağlantı “Analiz arşivi” olsun. Güncel parti kanıtı veya her ürün için rapor izlenimi verme.
- Kestane ürününde bağışıklık, öksürük, antibakteriyel ifadeleri ve altılı pakette “laboratuvar onaylı”, her kavanoza rapor, bağışıklık ve sindirim ifadelerini içerik sahibine doğrulat. Onaylı dayanak yoksa önerilen taslak “Kestane balı koyu renkli ve hafif buruk bir tada sahiptir. Yoğurtla veya kahvaltıda deneyebilirsiniz.” Paket için “Altı Signature karışımını tek kutuda keşfedin.” Etiket, alerjen ve saklama uyarılarını koru. İçerik sahibinin onayı olmadan ticari veya hukuki metni değiştirme.
- /mesafeli-satis-sozlesmesi gövdesinde 9 adet düz &apos; görünüyor (terms.txt). Kaynak dizgede çift kaçışı gider, metin olarak render et. Ham HTML enjekte etme. Ekran ve e-posta çıktısını ayrı kontrol et.
- /en sayfasında html lang=en olmasına rağmen Türkçe metin, ana sayfa canonical ve hreflang eksikliği gözlendi. Dil seçimi ve doğrudan URL için yönlendirme zincirini doğrula. Hazırsa gerçekten çevir, self-canonical ve karşılıklı tr/en/x-default kullan. Hazır değilse EN seçimini gizleme kararını sahibine sun. /tr ve / kopyaları için tek Türkçe kanonik adres koru.
- Ana sayfa title “Ham bal ve Superblend”. Öneri “Dr. Şenol | Saitabat Ham Balları ve Signature Serisi”. Ürünlerde mevcut Product, AggregateOffer ve BreadcrumbList yapısını koru. Kestane için iki fiyatı, Matcha için tek teklifi ve kampanya sonunu sayfa fiyatlarıyla karşılaştır.
- Formları, iletişim ve kargo bilgilerini tek kaynaktan besle. E-posta kayıt ve ödeme gibi dış etkili testleri yalnız hazırlık ortamında sahte verilerle çalıştır.

## Teslim ve kabul

1. PR başına değişen dosyalar, gerekçe, test komutu ve sonucu, kalan iş ve geri dönüş yöntemi. Sepet ve ödeme davranışı için var olan testleri çalıştır. Yeni testleri projenin kullandığı çerçevede yaz. Başarısız veya yapılamayan kontrolü belirt.
2. 320, 390, 768, 1024 ve 1440 px ekranlarda önce/sonra. Ayrıca %200 büyütme, klavye, Safari/iOS ve Android Chrome. Karşılaştırma için tasarim/ ve kanit/ kullan. Ödeme öncesi sunucu toplamı ile sepet tahmini farklarını raporla. Canlı mağazada sipariş oluşturma.
3. Kritik eşik, sepet, arama, indirim, menü ve onay testleri geçmeden sürümü hazır sayma. Kış görseli ve alternatifler yapılandırmadan kapatılabilsin. Geri almada önce görünüm seçimini önceki sürüme çevir, gerekirse ilgili commit'i geri al. Veritabanı ve fiyat kayıtlarına dokunma.
