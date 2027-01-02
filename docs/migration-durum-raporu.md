# Migration durum raporu (T0 — salt okunur)

**Proje:** Dr. Şenol Shop (`drsenol.shop`)  
**Supabase ref:** `afjjdslllhmoalyufabj`  
**Tarih:** 2026-12-15  
**Kapsam:** Repo’daki migration dosyaları 0004, 0006, 0010, 0011, 0012, 0013, 0014, 0015, 0030 — canlı şemada uygulanıp uygulanmadığı, kod bağımlılıkları ve önerilen konsolide SQL.  
**Önemli:** `0017_stock_movement.sql` görev bağlamında **canlıda uygulanmış** kabul edilmiştir; bu rapor 0017’yi uygulama paketine dahil etmez.

Bu belge yalnızca analiz içindir. **Hiçbir DDL/DML canlıya çalıştırılmamıştır.** Supabase MCP `execute_sql` bu ortamda yetki hatası verdi; doğrulama aşağıdaki salt okunur kanallarla yapıldı.

---

## 1. Doğrulama yöntemi (salt okunur)

| Kaynak | Ne ölçüldü |
|--------|----------------|
| `GET https://drsenol.shop/api/cart/apply-coupon` | `consume_coupon` RPC varlığı |
| `POST https://drsenol.shop/api/newsletter/subscribe` | `newsletter_subscribers` tablosu |
| `GET https://drsenol.shop/api/health/catalog-policy` | `site_settings` satırı (`tax_shipping_report`) + ürünler |
| `GET https://drsenol.shop/api/products?limit=1` | `products.*` içinde `limited_batch_label` kolonu |
| Vercel Runtime Errors (drsenolshop, son ~14 gün) | PostgREST / RPC hata mesajları |
| Repo kodu | Bağımlı route, lib ve admin sayfaları |
| `schema.sql` vs `supabase/apply/EKSIK_MIGRATIONS.sql` | Dokümantasyon / önceki konsolidasyon |

**Doğrulanamayanlar:** Admin-only tablolar (`daily_logs`, `customer_notes`), KVKK RPC (`anonymize_orders_for_user`), `product_reviews` (hata sessizce boş liste), `site_settings` varlığı (eksik tabloda uygulama varsayılanlara düşer, log düşmeyebilir).

---

## 2. Özet tablo

| Migration | Oluşturduğu şey | Canlıda var mı? | Bugün kırılan / riskli yollar | Tekrar çalıştırma |
|-----------|-----------------|-----------------|--------------------------------|-------------------|
| **0004** | `daily_logs` tablosu + trigger + RLS (policy yok) | **Belirsiz** (dışarıdan ölçülemedi) | `/admin/gunluk`, `POST /api/admin/daily-log` | Evet (idempotent) |
| **0006** | `site_settings` (key/value JSONB) + public SELECT policy | **Belirsiz**; `tax_shipping_report` yanıtı `null`, kargo değerleri kod varsayılanıyla aynı (250 / 2000) | Tema editörü, banka/havale, kargo admin, CMS anahtarları (`src/lib/site-settings.ts`, `home-content`, vb.) | Evet |
| **0010** | `newsletter_subscribers` + anon INSERT policy | **Hayır** — log: tablo yok; API 500 `DB_ERROR` | `POST /api/newsletter/subscribe`, hesap silmede unsubscribe güncellemesi | Evet |
| **0011** | `anonymize_orders_for_user(UUID, TEXT)` RPC | **Belirsiz** | `POST /api/auth/customer/delete-account` — RPC hatası loglanır, silme yine de devam eder; sipariş PII kalabilir | Evet (`CREATE OR REPLACE`) |
| **0012** | `product_reviews`, `product_review_stats` view, RLS | **Belirsiz** (genelde boş sayfa) | Ürün yorumları, `/admin/yorumlar`, `POST /api/reviews` | Evet |
| **0013** | `coupons` + `consume_coupon` + `increment_coupon_usage` | **Hayır** — log + canlı probe: `DB_ERROR`, fonksiyon yok | Sepet kuponu (`/api/cart/apply-coupon`), admin kuponlar, siparişte `validateCoupon` / `incrementCouponUsage` | Evet |
| **0014** | `orders.reminded_at`, `orders.reminder_count`, index | **Hayır** (bilinen kırılma) | `GET /api/cron/order-reminders` — `reminder_count` sütunu yok | Evet (`ADD COLUMN IF NOT EXISTS`) |
| **0015** | `customer_notes` + RLS (policy yok) | **Belirsiz** | `/admin/musteriler/[email]`, `/api/admin/customer-notes` | Evet |
| **0030** | `products.limited_batch_label` | **Büyük olasılıkla hayır** — `/api/products` `select *` yanıtında kolon yok | Ürün kartı/detay, admin ürün düzenleme (`warning` + kolon drop fallback) | Evet |

---

## 3. Migration bazında detay

### 0004 — `daily_logs`

- **Oluşturur:** Günlük patron notu + `metrics` JSONB; `(author_email, log_date)` unique; `set_updated_at` trigger; RLS açık, anon/authenticated policy yok (yalnız `service_role` API).
- **Canlı:** Doğrulanamadı.
- **Bağımlılıklar:** `src/lib/daily-log.ts`, `src/app/api/admin/daily-log/route.ts`, `/admin/gunluk`.
- **Kırılma:** Tablo yoksa admin günlük kaydı insert/upsert hatası; vitrin etkilenmez.
- **İdempotent:** Evet.

### 0006 — `site_settings`

- **Oluşturur:** Key/value JSONB (`bank_info`, `shipping_config`, `home_content`, `site_copy`, …); `site_settings_public_read` ile anon SELECT.
- **Canlı:** Kesin kanıt yok. Health endpoint `report: null` döndü; kargo `flat_fee: 250`, `free_threshold: 2000` — `src/lib/shipping-policy.ts` sabitleriyle özdeş (DB’den mi varsayılandan mı ayırt edilemedi). Eski `EKSIK_MIGRATIONS.sql` bu tabloyu eksik sayıyor.
- **Bağımlılıklar:** `src/lib/site-settings.ts`, checkout kargo, havale IBAN, tema (`/api/admin/home-content`), site kopyası, analiz raporları.
- **Kırılma:** Tablo yoksa okuma sessizce varsayılan; admin kayıtları 500 + kullanıcıya “site_settings yok” mesajları (`home-content`, `html-blocks`, …).
- **İdempotent:** Evet.

### 0010 — `newsletter_subscribers`

- **Oluşturur:** Bülten aboneleri; email UNIQUE; KVKK `consent_at`; anon/authenticated INSERT policy.
- **Canlı:** **Yok.** Vercel: `Could not find the table 'public.newsletter_subscribers'`. Canlı `POST /api/newsletter/subscribe` → `Abone olunamadı` (500).
- **Bağımlılıklar:** `src/lib/newsletter.ts`, footer/abone formları, `delete-account` pasifleştirme adımı.
- **İdempotent:** Evet.

### 0011 — `anonymize_orders_for_user`

- **Oluşturur:** Sipariş satırlarında PII anonimleştirme (email mask, adres temizleme, `user_id` null); yalnız `service_role` EXECUTE.
- **Canlı:** Doğrulanamadı (RPC çağrısı üretimde yapılmadı).
- **Bağımlılıklar:** `src/app/api/auth/customer/delete-account/route.ts`.
- **Kırılma:** RPC yoksa siparişler anonimleşmez; hesap silme auth tarafında yine tamamlanabilir (KVKK riski).
- **İdempotent:** Evet (`CREATE OR REPLACE`).

### 0012 — `product_reviews`

- **Oluşturur:** Yorum tablosu; onay akışı; `product_review_stats` view; RLS (onaylı public read, sahip insert/read).
- **Canlı:** Doğrulanamadı; `getApprovedReviews` hata durumunda boş dizi döner — sessiz degrade.
- **Bağımlılıklar:** `src/lib/reviews.ts`, `src/lib/reviews-admin.ts`, ürün sayfası, `/admin/yorumlar`, Telegram moderasyon.
- **Kırılma:** Tablo yoksa yorum oluşturma/admin onay `DB_ERROR`.
- **İdempotent:** Evet.

### 0013 — `coupons`

- **Oluşturur:** `coupons` tablosu; `consume_coupon(p_code, p_subtotal)` (validate); `increment_coupon_usage`.
- **Canlı:** **Eksik.** Vercel + canlı sepet probe: `Could not find the function public.consume_coupon(...)` → istemciye `code: "DB_ERROR"`, `Kupon doğrulanamadı.`
- **Bağımlılıklar:** `src/lib/coupons.ts`, `/api/cart/apply-coupon`, `/api/admin/coupons`, `src/lib/orders.ts` (sipariş + sayaç). **Not:** 0017 ile `orders.coupon_code` / `coupon_consumed_at` gelir; görev bağlamında 0017 uygulanmış kabulüyle kupon *doğrulama* yine 0013’e bağlıdır.
- **İdempotent:** Evet.

### 0014 — `order_reminders`

- **Oluşturur:** `orders.reminded_at`, `orders.reminder_count` (default 0), pending sipariş hatırlatma indexi.
- **Canlı:** **Eksik** (operasyonel bilgi: cron `reminder_count` üzerinde patlıyor).
- **Bağımlılıklar:** `src/app/api/cron/order-reminders/route.ts`, `sendPaymentReminder` e-postaları.
- **Kırılma:** Cron 500; bekleyen ödemelere hatırlatma gitmez.
- **İdempotent:** Evet.

### 0015 — `customer_notes`

- **Oluşturur:** Admin müşteri notları (email anahtarlı); RLS, policy yok.
- **Canlı:** Doğrulanamadı.
- **Bağımlılıklar:** `/admin/musteriler/[email]`, `/api/admin/customer-notes`.
- **İdempotent:** Evet.

### 0030 — `limited_batch_label`

- **Oluşturur:** `products.limited_batch_label TEXT` (opsiyonel vitrin notu).
- **Canlı:** **Büyük olasılıkla yok** — canlı ürün JSON’ında `limited_batch_label` anahtarı yok (`select *` ile çekim).
- **Bağımlılıklar:** `ProductCard`, ürün detay, admin `ProductEditForm`, `PATCH /api/admin/products/[id]` (`retryWithoutMissingColumns` uyarısı).
- **Kırılma:** Kolon yoksa etiket gösterilmez / kaydedilemez; katalog satışı sürer.
- **İdempotent:** Evet.

---

## 4. `supabase/apply/EKSIK_MIGRATIONS.sql` karşılaştırması

| Konu | `EKSIK_MIGRATIONS.sql` | Önerilen `T0_KONSOLIDE_EKSIK_0004_0030.sql` |
|------|------------------------|---------------------------------------------|
| 0004, 0006, 0010, 0012, 0013, 0015 | Dahil (migration metni kopyası) | Aynı bloklar |
| 0011 anonimleştirme RPC | **Yok** | **Eklendi** |
| 0014 hatırlatma kolonları | **Yok** | **Eklendi** |
| 0030 `limited_batch_label` | **Yok** | **Eklendi** |
| 0018 `display_order` / tema yorumu | **Var** (T0 dışı) | Bilerek **dahil değil** — ayrı uygulama |
| `set_updated_at` ön koşul | Var | Var |

---

## 5. Önerilen uygulama sırası (manuel, tek sefer)

**Ön koşullar (canlıda olmalı — bu T0 paketi değil):**

- `0001_orders` → `orders`, `set_updated_at()`, temel ENUM/RPC.
- `0017_stock_movement` (görev bağlamında tamamlanmış).
- İsteğe bağlı ama pratikte gerekli: `0018+` tema/sıralama migration’ları (CMS için; `EKSIK_MIGRATIONS.sql` içinde).

**Tek dosya:** `supabase/apply/T0_KONSOLIDE_EKSIK_0004_0030.sql`

**Önerilen sıra (dosya içi blok sırası = migration numarası):**

1. `set_updated_at()` (ön koşul)  
2. **0004** `daily_logs`  
3. **0006** `site_settings`  
4. **0010** `newsletter_subscribers`  
5. **0011** `anonymize_orders_for_user`  
6. **0012** `product_reviews` + view (önce `products` FK)  
7. **0013** `coupons` + RPC’ler  
8. **0014** `orders` hatırlatma kolonları  
9. **0015** `customer_notes`  
10. **0030** `products.limited_batch_label`  

**Uygulama sonrası repo adımları:** `schema.sql` snapshot güncelle; Supabase migration history ile hizala (Dashboard veya `supabase_migrations` tablosu varsa kayıt).

**Rollback notu:** Bu paket yalnızca şema ekler. Geri almak için tabloları `DROP TABLE … CASCADE` ve fonksiyonları `DROP FUNCTION` ile kaldırmak gerekir — **üretim verisi silinir**. Kolon rollback: `ALTER TABLE orders DROP COLUMN reminded_at, DROP COLUMN reminder_count`; `ALTER TABLE products DROP COLUMN limited_batch_label`. Kupon/yorum/newsletter **satır verisi** birikmişse yedek alınmadan DROP önerilmez. Güvenli geri dönüş: uygulama öncesi Supabase point-in-time backup / manuel dump.

---

## 6. Çok marka şeması (Goldylium + Dr. Şenol) — önkoşullar

T0 tamamlanmadan çok markalı tasarıma geçmek, eksik tablolar üzerinde `brand_id` eklemeyi karmaşıklaştırır. **Öneri:** Önce bu rapordaki konsolide paket + hâlihazırda eksik olan `0018` / `0024` vb. CMS migration’ları uygulanmış olsun.

Sonraki şema taslağı için tipik gereksinimler (henüz repo’da yok — planlama notu):

| Alan | Neden |
|------|--------|
| `brands` (veya enum) referans tablosu | Tek Supabase, iki vitrin; slug, domain, varsayılan para birimi |
| `products.brand_id` (veya mevcut `brand` TEXT’in normalize edilmesi) | Katalog filtreleri (`goldylium-catalog` bugün kategori ağacıyla ayırıyor) |
| `categories.brand_id` | Kozmetik ağacının Dr. Şenol’dan izole listelenmesi |
| `orders.brand_id` | Raporlama, e-posta şablonu, Telegram |
| `coupons.brand_id` | Markaya özel kampanya |
| `site_settings` → marka scoped key (`brand_id` + `key` composite PK veya `key` prefix) | Banka/kargo/tema ayrımı |
| `product_reviews.brand_id` (veya ürün üzerinden join) | Moderasyon |
| `newsletter_subscribers.brand_id` veya `source` standardizasyonu | İzin / segment |
| RLS politikalarının marka filtresi | Anon yalnız kendi markasının public ayar/yorumlarını görsün |
| Backfill | Mevcut tüm satırlara varsayılan `dr_senol` brand id |

Mevcut kodda `products.brand` TEXT ve Goldylium ayrımı büyük ölçüde **kategori slug** (`kozmetik`) ile yapılıyor; çok marka geçişi bu mantığın DB düzeyine taşınması anlamına gelir.

---

## 7. Repo vs canlı tutarsızlığı

- `schema.sql` başlığında 0004–0017’nin uygulandığı yazıyor; **canlı sinyaller** 0010, 0013, 0014 (ve muhtemelen 0030) için aksi yönde.
- Bu rapor **canlı davranışı** esas alır; snapshot güncellenene kadar `schema.sql` güvenilir canlı kaynak sayılmamalı.

---

## 8. İlgili dosyalar

- Konsolide SQL (uygulanmayacak taslak): `supabase/apply/T0_KONSOLIDE_EKSIK_0004_0030.sql`
- Eski paket: `supabase/apply/EKSIK_MIGRATIONS.sql`
- Kaynak migration’lar: `supabase/migrations/0004_*.sql` … `0030_*.sql`