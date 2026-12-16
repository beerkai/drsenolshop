# Signature paket görselleri — CDN yükleme

Kaynak arşiv: `Signature-7in1` zip (webp site için, jpg arşiv).

## Hedef

- **Bucket:** Supabase Storage `products` (public) veya mevcut süreçte kullanılan `cdn.drsenol.shop` senkron klasörü
- **Yol:** `products/<slug>/<n>.webp` — DB `images` dizisinde **bucket öneki olmadan** `slug/n.webp` yazılır (ör. `signature-collection-7-in-1/1.webp`)

## Dosya eşlemesi (her paket)

| Sıra (site) | Zip (webp) |
|-------------|------------|
| 1.webp | webp/01-studyo.webp |
| 2.webp | webp/02-sahne.webp |
| 3.webp | webp/03-kapak.webp |
| 4.webp | webp/04-icerik.webp |
| 5.webp | (yalnız 7-in-1) webp/06-matcha.webp |
| 6.webp | (yalnız 7-in-1) webp/07-tadim.webp |

**Siteye konmayan:** `05-story.jpg` (sosyal medya), `08-banner.webp` (7-in-1 masaüstü banner — ayrı iş).

## Paket klasörleri

- `01-signature-collection-7-in-1` → `signature-collection-7-in-1/`
- `02-botanik-uclu` → `botanik-uclu/`
- `03-kovan-ikilisi` → `kovan-ikilisi/`
- `04-orman-ikilisi` → `orman-ikilisi/`
- `05-kis-isigi-yilbasi` → `kis-isigi-yilbasi/`

Etiket ve yazıları kırpmayın. Yükleme sonrası ürün sayfasında galeri sırasını kontrol edin.

## Thumb (isteğe bağlı)

Kart performansı için `public/thumbs/<slug>/n.webp` manifeste eklenebilir (`src/lib/image-thumb-manifest.json`). Eksik thumb olması görselleri kırmaz; tam boy CDN URL kullanılır.