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

Dosyalar repoda; **otomatik uygulanmaz**. **0031 çalıştırıldıktan sonra** `site_settings` birincil anahtarı `(brand, key)` olur; admin ayar upsert’i bileşik anahtarı dener, gerekirse eski `key` yoluna düşer.

**Kısa kesinti penceresi:** SQL’i uygulayın → doğrulayın → her iki Vercel projesinde `NEXT_PUBLIC_BRAND_DB_FILTER=1` (ve Goldylium için `NEXT_PUBLIC_BRAND`) ayarlayın → **yeniden deploy edin**. `NEXT_PUBLIC_*` değişkenleri build/runtime’a gömülür; env kaydı tek başına yetmez.

Sıra:

1. `supabase/migrations/0031_multi_brand.sql` — tek transaction (`BEGIN`/`COMMIT`): `brand` kolonları, indeksler, backfill, kupon RPC
2. **products.brand:** canlıda ürün hattı metni (`Dr. Şenol` vb.) kiracı değerine (`drsenol` / `goldylium`) dönüşür. Ürün sayfası JSON-LD marka adı kodda sabittir (`src/lib/jsonld.ts` → `Dr. Şenol`); SEO çıktısı değişmez.
3. Doğrulama: parfüm kayıtları `brand = 'goldylium'`
4. Her iki projede env + **redeploy**
5. İsteğe bağlı (staging): `0032_order_number_per_brand.sql` — `GL-YYYY-NNNN` (DS için mevcut `orders_yearly_seq` aynı kalır)

Geri alma: Kodu eski sürüme döndürüp deploy etmek veya `NEXT_PUBLIC_BRAND_DB_FILTER` kapatıp **yeniden deploy** etmek gerekir (anında etki yok). SQL geri almak için DB yedeği; production’da kolon drop önerilmez.

## 3. PayTR paneli (Goldylium üye işyeri)

- **Bildirim URL (callback):** `https://goldylium.com/api/payments/paytr/callback`
- **Başarılı ödeme URL:** uygulama token isteğinde `merchant_ok_url` olarak `https://goldylium.com/odeme/basarili?no=...` üretir
- **Başarısız ödeme URL:** `https://goldylium.com/odeme/basarisiz?no=...`
- **Test modu:** `PAYTR_TEST_MODE=1` yalnızca önizleme/staging’de (canlıda `VERCEL_ENV=production` / `CLOUDFLARE_ENV=production` iken yok sayılır). Canlıda gelen `test_mode=1` callback’leri: sipariş bulunur → hash doğrulanır → sipariş **güncellenmez**, log yazılır, PayTR’ye **HTTP 200 OK** (400 değil; aksi halde PayTR sürekli retry yapar).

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