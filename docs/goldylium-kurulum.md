# Goldylium — ikinci marka kurulum rehberi

Bu belge, **aynı kod deposunun** Vercel üzerinde ikinci bir proje olarak `goldylium.com` için yayınlanmasını açıklar. Veritabanı tek Supabase projesidir; marka ayrımı `brand` kolonu ve ortam değişkenleriyle yapılır.

## 1. Vercel projesi (Goldylium)

Dr. Şenol Shop projesini şablon alarak yeni bir Vercel projesi oluşturun. GitHub repo **aynı** kalır; dal stratejisi `main` üzerinden production.

### Zorunlu ortam değişkenleri (Goldylium production)

| Değişken | Örnek / not |
|----------|-------------|
| `NEXT_PUBLIC_BRAND` | `goldylium` |
| `NEXT_PUBLIC_SITE_URL` | `https://goldylium.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Dr. Şenol ile **aynı** proje URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Aynı anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Aynı service role (sunucu) |
| `NEXT_PUBLIC_BRAND_DB_FILTER` | Migration sonrası `1` |
| `PAYTR_GOLDYLIUM_MERCHANT_ID` | PayTR Goldylium mağaza (hazır olunca) |
| `PAYTR_GOLDYLIUM_MERCHANT_KEY` | |
| `PAYTR_GOLDYLIUM_MERCHANT_SALT` | |
| `RESEND_*` | Goldylium gönderici adresleri (tercihen ayrı) |
| `TELEGRAM_*` | İsteğe bağlı aynı bot; bildirimler marka etiketi taşır |

Dr. Şenol projesinde **`NEXT_PUBLIC_BRAND` tanımlamayın** veya `drsenol` bırakın; `PAYTR_*` (Goldylium öneksiz) mevcut canlı ödeme davranışını korur.

### Dr. Şenol projesi (değişiklik yok)

- `NEXT_PUBLIC_SITE_URL=https://drsenol.shop`
- `PAYTR_MERCHANT_ID` / `KEY` / `SALT` — mevcut üye işyeri
- `NEXT_PUBLIC_BRAND_DB_FILTER` — migration uygulanana kadar **kapalı**; sonra `1` önerilir

## 2. SQL uygulama sırası

Dosyalar repoda; **otomatik uygulanmaz**. Sıra:

1. `supabase/migrations/0031_multi_brand.sql` — `brand` kolonları, indeksler, Goldylium backfill, kupon RPC
2. Doğrulama: `products` / `categories` için `brand = 'goldylium'` parfüm kayıtları
3. Her iki Vercel projede `NEXT_PUBLIC_BRAND_DB_FILTER=1`
4. İsteğe bağlı (staging’de test): `supabase/migrations/0032_order_number_per_brand.sql` — `GL-YYYY-NNNN` sipariş numaraları

Geri alma (rollback): `NEXT_PUBLIC_BRAND_DB_FILTER` değerini kaldırın veya `0` yapın (kod kolon sorgusu yapmaz). SQL geri almak için yedekten restore gerekir; production’da kolon drop önerilmez.

## 3. PayTR paneli (Goldylium üye işyeri)

- **Bildirim URL (callback):** `https://goldylium.com/api/payments/paytr/callback`
- **Başarılı ödeme URL:** uygulama token isteğinde `merchant_ok_url` olarak `https://goldylium.com/odeme/basarili?no=...` üretir
- **Başarısız ödeme URL:** `https://goldylium.com/odeme/basarisiz?no=...`
- Canlı ortamda test işlemi: yalnızca `PAYTR_TEST_MODE=1` (önizleme); production’da test_mode callback’leri reddedilir

Goldylium PayTR env’leri eksikse checkout **kart seçeneğini kapatır** ve sipariş oluşturma açık hata mesajı verir.

## 4. Cloudflare DNS (goldylium.com)

Vercel’e yönlendirme (örnek):

| Tür | Ad | İçerik |
|-----|-----|--------|
| `CNAME` | `@` veya `www` | Vercel’in verdiği hedef (`cname.vercel-dns.com` vb.) |
| `TXT` | `@` | Vercel domain doğrulama kaydı |

`cdn` alt alanı kullanılacaksa Dr. Şenol CDN stratejisiyle aynı mantıkta ayrı kayıt tanımlanır (`NEXT_PUBLIC_CDN_URL`).

## 5. Palet (yapılandırma referansı)

Goldylium token renkleri kodda `src/lib/brand/config.ts` içinde:

- Gece laciverti `#0C2039`
- Safir mavisi `#305579`
- Şampanya altını `#CFB17C`
- Buz mavisi `#EAF0F5`
- İnci beyazı `#FAFBF9`

Vitrin UI ayrı bir iş paketinde (`src/styles/tokens`, `brand-ui`) bu paletle inşa edilecektir.

## 6. Testler (CI / lokal)

```bash
npm run test:campaign-pricing
npm run test:paytr-brand
npx tsc --noEmit
npm run lint
npx next build
```

`npm run build` kullanmayın; production DB’ye yazan scriptleri tetikler.