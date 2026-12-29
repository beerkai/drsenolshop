# Öneri: Admin fiyat, indirim ve kampanya yönetimi

**Durum:** UI mockup only (`/admin/oneri/fiyat-indirim/*`). Canlı fiyat mantığı, DB ve storefront değiştirilmedi.

> Next.js private folder kuralı nedeniyle URL `/_oneri/` değil **`/admin/oneri/`** kullanıldı.

## 1. Mevcut model (bugün)

### Veri katmanı

| Alan | Tablo | Anlam |
|------|--------|--------|
| `base_price` | `products` | Varyantsız ürünlerde liste/satış referansı. Admin düzenleyebilir. |
| `tax_rate` | `products` | KDV % (gıda 1, kozmetik 20). Fiyatlar **KDV dahil** gösterilir; checkout snapshot’ında kullanılır. |
| `stock_quantity` | `products` | Varyantsız stok. |
| `price` | `product_variants` | **Liste fiyatı** (üstü çizili / karşılaştırma tabanı). |
| `discount_price` | `product_variants` | **Raf indirimi** — `price`’tan düşükse shelf fiyatı. Admin ürün formunda **görünmez ve düzenlenemez** (yalnız stok). |
| `compare_price` | `product_variants` / `products` | Vitrin rozeti için; migration/backfill ile uyumlu. Kampanya tek başına rozet üretmez. |
| Kuponlar | `coupons` | Sepet checkout’ta **ayrı katman** (`/admin/kuponlar`). Ürün fiyatı değil. |

### Vitrin fiyatı (`src/lib/campaign.ts` + `getVariantPrice`)

1. `shelf = discount_price` varsa ve `price`’tan düşükse shelf; yoksa `price`.
2. **Kampanya penceresi** (`NEXT_PUBLIC_CAMPAIGN_*`, varsayılan %30, Yılbaşı 2026):  
   `effective = min(shelf, round2(price × (1 − percent/100)))`.
3. Kampanya **ikinci indirim katmanı değil** — shelf 1700 + kampanya %30 → 1400 (1700’ün üstüne %30 eklenmez).
4. Daha derin shelf indirimi korunur (`price 1000, discount_price 600` → 600).
5. Set/bundle slug’ları da kampanyaya dahil; kendi `discount_price` daha düşükse o kalır.

Testler: `npm run test:campaign-pricing`, `npm run test:campaign-consistency`.

### Admin UX bugün

- **Temel fiyat:** varyantlı üründe disabled + “kullanılmaz” — çünkü fiyat `product_variants.price` üzerinden.
- **%30:** env kampanyası; admin’de görünmez.
- **Mobil:** `pn-table` global `min-width: 720px` + varyant tablosu `minWidth: 420px` → kart dışına taşma.

---

## 2. Önerilen mantık

### Kavramlar (admin dilinde)

| Admin etiketi | DB karşılığı | Açıklama |
|---------------|--------------|----------|
| Liste fiyatı | `price` | Müşteriye çizili gösterilen tutar (kampanya aktifken genelde bu). |
| Raf / ürün indirimi | `discount_price` | Kalıcı veya ürün bazlı indirim. |
| Mağaza indirimi | `catalog_discounts` (yeni) veya env kampanya | Tarihli, kapsamlı kampanya. |
| Kupon | `coupons` | Sepet aşaması; ürün indirimiyle karıştırılmaz. |

### Ürün sayfası

- Varyantlı ürün: **Temel fiyat gizli**; bilgi kutusu + varyant tablosu (liste / raf / **müşteri görür** / stok).
- **Ürün indirimi seçici:** Yok, %10…%30, özel %, sabit TL → varyant `discount_price` veya hesaplanan shelf.
- Aktif mağaza kampanyası varsa: **“Kampanyadan geliyor”** rozeti + `İndirimler` sayfasına link; ürün override daha düşükse uyarı.
- İsteğe bağlı tarih (ürün özel indirim).

### İndirimler sayfası (`/admin/indirimler` — gelecek)

- Liste: ad, kapsam (tüm / kategori / ürün / varyant), %, tarih, durum, etkilenen ürün sayısı.
- Oluştur/düzenle: masaüstü modal, mobil bottom sheet.
- Mevcut env kampanyasını tek kayıt olarak **içe aktar** (read-only sync veya migration).

### Öncelik kuralları (mevcut kodla uyumlu)

```text
unit_list = variant.price (veya base_price)
shelf     = min(unit_list, discount_price ?? unit_list)  // discount_price geçerliyse

IF catalog_campaign_active AND product_in_scope:
  campaign_price = round(unit_list * (1 - campaign_percent/100))
  customer_price = min(shelf, campaign_price)
ELSE:
  customer_price = shelf

CHECKOUT (ayrı):
  coupon applies on sum(customer_price * qty)  // kargo hakkı liste tutarına göre (mevcut kural)
```

- **Ürün/varyant `discount_price`** kampanya ile **üst üste binmez**; **daha düşük olan** kazanır (bugünkü `priceFromListAndDiscount`).
- Gelecekte DB kampanyası env’in yerini alırsa aynı formül, `getCampaignConfig()` DB’den beslenir.
- KDV: tüm tutarlar KDV dahil; oran yalnız fatura/rapor ayrıştırması için.

### Kupon vs katalog indirimi

| | Katalog / ürün indirimi | Kupon |
|--|-------------------------|--------|
| Nerede | Vitrin, ürün, sepet birim fiyatı | Checkout son adım |
| Admin | İndirimler + ürün sayfası | Kuponlar |
| Müşteri | Otomatik | Kod girer |

---

## 3. Önerilen DB (uygulanmadı)

```sql
-- catalog_discounts: mağaza geneli kampanyalar
CREATE TABLE IF NOT EXISTS catalog_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value >= 0),
  scope_type TEXT NOT NULL CHECK (scope_type IN ('all', 'category', 'products', 'variants')),
  scope_payload JSONB NOT NULL DEFAULT '{}',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Ürün sayfası override (opsiyonel — scope products yeterli olabilir)
ALTER TABLE products ADD COLUMN IF NOT EXISTS catalog_discount_override JSONB;

-- Admin: varyant fiyat düzenleme zaten kolonlarda; PATCH API genişletmesi yeterli
-- ALTER yok; API admin/products/[id] → variant_prices: { id: { price, discount_price } }
```

RLS: anon SELECT yok; admin API `service_role`.

---

## 4. Uygulama planı (onay sonrası)

1. **Faz A — Admin okuma:** Ürün formunda `getVariantPrice` ile “müşteri görür”, kampanya etiketi; varyant fiyat alanları (PATCH API).
2. **Faz B — İndirimler CRUD:** `catalog_discounts` + `/admin/indirimler`; env kampanyasını içe aktar.
3. **Faz C — `getCampaignConfig`:** env fallback + DB aktif kayıt; feature flag.
4. **Mobil:** Varyant tablosu → kart veya `min-width` kaldır + `overflow-x` kart içinde.
5. Test: mevcut `test:campaign-pricing` + admin API integration.

---

## 5. Mockup rotaları

| URL | Ekran |
|-----|--------|
| `/admin/oneri/fiyat-indirim/urun` | Ürün fiyat & varyant önerisi |
| `/admin/oneri/fiyat-indirim/indirimler` | İndirimler listesi |
| `/admin/oneri/fiyat-indirim/indirimler/yeni` | Oluştur (mobil sheet / desktop modal) |
| `?theme=light` | Açık tema örneği (İndirimler listesi) |

Ekran görüntüleri (repo):

- `docs/oneri-fiyat-indirim-screenshots/oneri-urun-mobile-dark.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-urun-desktop-dark.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-urun-desktop-light.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-indirimler-mobile-dark.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-indirimler-desktop-dark.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-indirimler-light-desktop.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-indirim-form-mobile-dark.png`
- `docs/oneri-fiyat-indirim-screenshots/oneri-indirim-form-desktop-dark.png`

Yeniden üretmek: `npx next dev` + `npx tsx scripts/screenshot-fiyat-indirim-proposal.mts`.