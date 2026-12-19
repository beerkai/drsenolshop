# Ortak tasarım notları

Kaynak kod: `src/lib/email-theme.ts` + `src/lib/supabase-auth-email-html.ts`

- Tek sütun, max 600px genişlik, mobil uyumlu tablo iskeleti
- Inline CSS (Outlook & Gmail uyumu)
- Vitrin token'ları: arka plan `#fdfbf6`, kart `#ffffff`, primary `#1c392d`, vurgu `#ab7340`, metin `#1c241f`
- Başlık fontu: Georgia / Source Serif fallback; gövde: DM Sans / Arial
- Primary CTA: koyu yeşil buton (`#1c392d`), min 44px dokunma alanı
- `npm run sync:auth-email-templates` — `supabase/email-templates/*.html` dosyalarını TS kaynağından yeniler

Logo: harici asset yok; forest yeşil marka şeridi + “Dr. Şenol” wordmark (vitrin header ile uyumlu).