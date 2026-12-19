# Dr. Şenol Shop • Seri giriş

## İlk gün

Yönetim → Defter → **1 Ocak 2026’dan başla** seçeneğini açın. Doğrudan adres `/admin/defter/seri?date=2026-01-01`. Günlük kullanırken **Seri giriş** seçili günden başlar. PWA kısayolu bugünü açar. Bekleyen taslak varsa kendi tarihiyle geri gelir. Ekrandaki tarihi kontrol edin.

1. **34 ABC 123** yazıp Enter'a basın. Plaka yoksa MERCAN-KADIR gibi bir etiket yazabilirsiniz. Boşluklar kaldırılır ve Türkçe harfler dönüştürülür.
2. **1250,50** yazıp Enter'a basın. Satır taslağa eklenir ve imleç plakaya döner. 1.250,50 ve 1250.50 de kabul edilir. **1.250, bin iki yüz elli TL** olarak okunur.
3. Kâğıttaki sonraki satıra geçin. İlk açılışta nakit, rehbersiz, müşteri ödedi seçilidir. Çalışan, kart/nakit ve rehber seçimi sonraki satırlarda korunur. Ödeme durumlarını her satışta kontrol edin. Saat boşsa bilinmiyor olarak saklanır.
4. Toplamı kontrol edip **Ctrl + Enter** ile taslağı sunucuya gönderin. Kaydedildi mesajını bekleyin. 100 satır dolunca kaydedip aynı gün devam edin. Ekrandaki taslak toplamı yalnızca o paketi gösterir.
5. **Page Down** ile sonraki güne geçin. Kaydedilmemiş satır varken tarih değişmez. Bir günün tamamını kontrol etmek için Günlük defter bağlantısını kullanın.

## Klavye kartı

| Tuş | İşlem |
| --- | --- |
| Enter | Plakadan tutara geçer. Tutarda satırı taslağa ekler |
| F2 / F3 | Kart ve nakit arasında geçiş / rehber seçimini değiştir |
| F4 | Çalışanı seçmek için okları veya adın ilk harflerini kullanın. Enter ile plakaya dönün |
| F7 | GGAAYYYY biçiminde tarih seçin. Örneğin 15022026 |
| F8 | Not alanı |
| F9 / F10 | Müşteri ödedi / rehbere ödendi durumunu değiştir |
| Shift + Enter | Rehberli satışta tutardan özel komisyon alanına geç |
| Ctrl + ↑ | Son taslak satırını düzelt. Enter ile değişikliği işle |
| Esc | Açık satırı bırak. Düzenliyorsanız eski satır kalır |
| Tab / Shift + Tab | Sonraki / önceki kontrol. Düğmede Enter, kutuda boşluk kullanın |
| Ctrl + Enter veya ⌘ + Enter | Taslağı deftere kaydet |
| Page Up / Page Down | Bir önceki / sonraki gün |

Bazı klavyelerde F tuşları için Fn gerekir. Dokunmatik ekranda aynı kontroller düğme olarak bulunur. Rehber açıkken komisyon boş bırakılırsa çalışan oranı, tanımlı değilse %50 uygulanır. Sabit komisyon için tutarı yazın. Farklı bir oran gerekiyorsa çalışan veya tutar değişikliğinden sonra değeri kontrol edin.

## Kayıt güvenliği

- **Enter taslağa ekler. Ctrl + Enter sunucuya kaydeder.** Taslak, tarayıcıda kullanıcıya göre yerel olarak tutulur. Paylaşılan cihazda açık taslak bırakmayın. Çerezleri ve site verilerini silmek taslağı kaybettirebilir. Tek sekmede çalışın.
- Ekran önceden açıksa bağlantı kesildiğinde yazmaya devam edebilirsiniz. İlk açılış, oturum doğrulaması, kayıt ve Excel internet gerektirir. Otomatik arka plan gönderimi yoktur.
- Bağlantı hatasında satırları yeniden yazmadan aynı taslağı tekrar gönderin. Gün, plaka ve tutar eşleşirse olası tekrar için satır numaralarını kontrol edin. Onay yalnızca gerçekten farklı satışlar için verilmelidir.
- Daha önce Telegram üzerinden girilen satışlar da defterde kalır. Önce tüm defteri indirip hangi günlerin dolu olduğunu kontrol edin.

## Excel

Günlük defterde **Excel indir (.xlsx)** bölümünü açın. Başlangıç ve bitiş günleri dahildir. **Tüm defteri indir** eski kayıtlar da dahil olmak üzere kaydedilen bütün tarihleri alır. Listede seçili filtreler uygulanmaz. Aktarımı diğer kullanıcıların değişiklik yapmadığı sırada çalıştırın. Çok büyük dosyalarda bilgisayar tercih edin.

Özet, Satışlar, Günler, Çalışanlar ve Plakalar sekmeleri bulunur. Çalışanlar ada, plakalar normalleştirilmiş etikete göre gruplandırılır. Satışlar sekmesinde özgün kayıt kimlikleri ve kaydı ekleyen kullanıcı bilgisi bulunur. Dosyayı güvenli saklayın.

Ciroya ödenmemiş satışlar dahildir. Komisyon sonrası tutar cirodan tüm rehber paylarının düşülmesiyle hesaplanır. Tahsilat ve rehber ödemeleri güncel işaretlere göre satış gününe yazılır. Ayrı bir ödeme tarihi, kısmi ödeme veya ürün maliyeti takibi yapılmaz. Bu tutarları net kâr olarak yorumlamayın.
