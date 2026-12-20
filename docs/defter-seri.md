# Dr. Şenol Shop • Seri giriş

## İlk gün

Yönetim → Defter → **1 Ocak 2026’dan başla** seçeneğini açın. Doğrudan adres `/admin/defter/seri?date=2026-01-01`. Günlük kullanırken **Seri giriş** seçili günden başlar. PWA kısayolu bugünü açar. Bekleyen taslak varsa kendi tarihiyle geri gelir. Ekrandaki tarihi kontrol edin.

1. **34 ABC 123** yazıp Enter'a basın. Plaka yoksa MERCAN-KADIR gibi bir etiket yazabilirsiniz. Plakası bilinmeyen müşteriler için **BİLİNMEYEN** yazın (`bilinmeyen`, `BILINMEYEN` de kabul edilir; kayıt **BİLİNMEYEN** olur). Aynı gün birden fazla BİLİNMEYEN satışı girebilirsiniz. Veritabanında `0040_ledger_unknown_plate` migration’ı uygulanmamışsa kayıt “doğrulanamadı” hatası verebilir. Boşluklar kaldırılır; plaka dışındaki Türkçe harfler dönüştürülür.
2. **1250,50** yazıp Enter'a basın. Satır taslağa eklenir ve imleç plakaya döner. 1.250,50 ve 1250.50 de kabul edilir. **1.250, bin iki yüz elli TL** olarak okunur. Deftere toplam yazmak için **7675\*2**, **1500+1500** veya kâğıttaki gibi **1500/1500** (iki payın toplamı, bölme değil) yazabilirsiniz; alanı terk edince veya Enter ile sonuç görünür.
3. Kâğıttaki sonraki satıra geçin. İlk açılışta nakit, rehbersiz, müşteri ödedi seçilidir. Rehberli satışta **Rehbere ödendi** varsayılan işaretlidir. Çalışan, kart/nakit ve rehber seçimi sonraki satırlarda korunur. Müşteri/rehber ödeme kutularını her satışta kontrol edin. Saat boşsa bilinmiyor olarak saklanır.
4. Toplamı kontrol edip **⌘ + Enter** (Windows/Linux: **Ctrl + Enter**) ile taslağı sunucuya gönderin. Kaydedildi mesajını bekleyin. 100 satır dolunca kaydedip aynı gün devam edin. Ekrandaki taslak toplamı yalnızca o paketi gösterir.
5. **Page Down** ile sonraki güne geçin. Kaydedilmemiş satır varken tarih değişmez. Bir günün tamamını kontrol etmek için Günlük defter bağlantısını kullanın.

Kısayol listesini görmek için sayfa başındaki **Klavye Kılavuzu** düğmesine basın veya **⌘K** / **Ctrl+K** kullanın. Aynı tuş diğer yönetim sayfalarında komut paletini açar; seri girişte kılavuzu açar.

## Klavye kartı

F tuşları kullanılmaz. Mac’te etiketler ⌘ ⇧ ↵, Windows ve Linux’ta Ctrl Shift Enter olarak görünür.

| Mac | Windows / Linux | İşlem |
| --- | --- | --- |
| ↵ | Enter | Plakadan tutara geçer. Tutarda satırı taslağa ekler |
| ⇧↵ | Shift+Enter | Rehberli satışta tutardan özel komisyon alanına geç |
| ⌘↵ | Ctrl+Enter | Taslağı deftere kaydet |
| ⌘↑ | Ctrl+↑ | Son taslak satırını düzelt. Enter ile değişikliği işle |
| Esc | Esc | Açık satırı bırak. Kılavuz açıksa kapat |
| ⌘⇧K | Ctrl+Shift+K | Kart ve nakit arasında geçiş |
| ⌘Y | Ctrl+Y | Rehber seçimini değiştir (Windows/Linux’ta tarayıcı “yeniden yap” yerine burada geçer) |
| ⌘⇧E | Ctrl+Shift+E | Çalışanı seç. Enter ile plakaya dönün |
| ⌘⇧U | Ctrl+Shift+U | Not alanı |
| ⌘⇧M | Ctrl+Shift+M | Müşteri ödedi durumunu değiştir |
| ⌘⇧O | Ctrl+Shift+O | Rehbere ödendi durumunu değiştir |
| ⌘⇧D | Ctrl+Shift+D | Tarih alanına odaklan |
| ⌘K | Ctrl+K | Klavye kılavuzunu aç / kapat |
| PgUp / PgDn | Page Up / Page Down | Bir önceki / sonraki gün |
| Tab / ⇧Tab | Tab / Shift+Tab | Sonraki / önceki kontrol. Düğmede Enter, kutuda boşluk kullanın |

Dokunmatik ekranda aynı kontroller düğme olarak bulunur. Rehber açıkken komisyon boş bırakılırsa çalışan oranı, tanımlı değilse %50 uygulanır. Sabit komisyon için tutarı yazın. Farklı bir oran gerekiyorsa çalışan veya tutar değişikliğinden sonra değeri kontrol edin.

## Kayıt güvenliği

- **Enter taslağa ekler. ⌘ + Enter veya Ctrl + Enter sunucuya kaydeder.** Taslak, tarayıcıda kullanıcıya göre yerel olarak tutulur. Paylaşılan cihazda açık taslak bırakmayın. Çerezleri ve site verilerini silmek taslağı kaybettirebilir. Tek sekmede çalışın.
- Ekran önceden açıksa bağlantı kesildiğinde yazmaya devam edebilirsiniz. İlk açılış, oturum doğrulaması, kayıt ve Excel internet gerektirir. Otomatik arka plan gönderimi yoktur.
- Bağlantı hatasında satırları yeniden yazmadan aynı taslağı tekrar gönderin. Gün, plaka ve tutar eşleşirse olası tekrar için satır numaralarını kontrol edin (BİLİNMEYEN satırları bu uyarıya dahil değildir). Onay yalnızca gerçekten farklı satışlar için verilmelidir.
- Daha önce Telegram üzerinden girilen satışlar da defterde kalır. Önce tüm defteri indirip hangi günlerin dolu olduğunu kontrol edin.

## Excel

Günlük defterde **Excel indir (.xlsx)** bölümünü açın. Başlangıç ve bitiş günleri dahildir. **Tüm defteri indir** eski kayıtlar da dahil olmak üzere kaydedilen bütün tarihleri alır. Listede seçili filtreler uygulanmaz. Aktarımı diğer kullanıcıların değişiklik yapmadığı sırada çalıştırın. Çok büyük dosyalarda bilgisayar tercih edin.

Özet, Satışlar, Günler, Çalışanlar ve Plakalar sekmeleri bulunur. Çalışanlar ada, plakalar normalleştirilmiş etikete göre gruplandırılır. Satışlar sekmesinde özgün kayıt kimlikleri ve kaydı ekleyen kullanıcı bilgisi bulunur. Dosyayı güvenli saklayın.

Ciroya ödenmemiş satışlar dahildir. Komisyon sonrası tutar cirodan tüm rehber paylarının düşülmesiyle hesaplanır. Tahsilat ve rehber ödemeleri güncel işaretlere göre satış gününe yazılır. Ayrı bir ödeme tarihi, kısmi ödeme veya ürün maliyeti takibi yapılmaz. Bu tutarları net kâr olarak yorumlamayın.
