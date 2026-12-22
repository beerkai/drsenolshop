# Meta ölçüm doğrulama (dataset `1484132159236188`)

Bu belge **kod davranışını** özetler. Meta Business Suite / Etkinlik Kurulum Aracı’ndaki
otomatik tıklama kuralları ayrı izlenir; çalışan sunucu + Pixel çağrıları koddan kaldırılmaz.

## AddToCart (tarayıcı)

- Tek kaynak: `src/lib/cart-context.tsx` — `POST /api/cart/validate` başarılı olduktan sonra
  `trackBrowserEvent('AddToCart', …)` bir kez çalışır.
- `content_ids` / `contents[].id` = seçili varyant UUID’si (`metaContentId`).
- Çift tıklama: yalnızca bir doğrulama + bir AddToCart (E2E: `scripts/e2e/run-e2e.mjs`).

## InitiateCheckout (sunucu)

- Ödeme sayfasında Pixel yok; `sendInitiateCheckout` → `POST /api/meta/events`.
- Aynı sepet imzası için `sessionStorage` ile tek IC (sayfa yenilemede tekrar yok).
- Teslimat özeti: `meta_capi_delivery_log` (migration `0043`).

## Purchase (sunucu)

- Yalnız PayTR hash’i doğrulanmış `payment_status=captured` sonrası `processPaidOrderPurchase`.
- `event_id` sipariş UUID’sinden türetilir; yinelenen callback’lerde tek gönderim (`meta_capi_events`).
- İzin sipariş anında kaydedilir, ödeme anında yeniden doğrulanır; geri çekilince `skipped`.
- Sahte başarı URL’si Purchase üretmez.

## Otomatik testler

| Kapsam | Komut |
|--------|--------|
| Birim (Purchase mantığı) | `npm run test:meta-purchase` |
| Birim (izin / URL) | `npm run test:meta-consent` |
| Uçtan uca (mock PayTR + mock Meta) | `npm run test:e2e:meta` |
| InitiateCheckout + Purchase raporu | E2E çıktısındaki `InitiateCheckout` / `Purchase` sayıları |

E2E ortamı gerçek ödeme veya canlı Meta raporu kullanmaz; mock uç `127.0.0.1:4010` olayları
kaydeder (`events_received`, HTTP durumu, `event_name`).

## Katalog + derin bağlantı

- `GET /meta-products.csv` — vitrin fiyatları ile CSV.
- `?variant=` ve `?vid=` ürün sayfasında başlangıç varyantı + fiyat + ViewContent hizası.