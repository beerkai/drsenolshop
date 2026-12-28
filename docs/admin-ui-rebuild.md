# Admin UI Rebuild — Obsidian Lab (Dark + Light)

> **Kapsam:** yalnızca `/admin/**`  
> **Dokunulmaz:** vitrin (`/[locale]/**`), `goldylium`, Telegram komutları (`/yeni`, `/durum`, `/stok`, `/ozet`)  
> **Doğrulama:** `npx tsc --noEmit` + `npx next build` — **asla** `npm run build`

Bu doküman, Admin panelinin Obsidian Lab görsel sistemini başka ajanların aynı dille sürdürebilmesi için tek kaynaktır.

---

## 1. Vizyon

**İsim:** Obsidian Lab — koyu varsayılan, açık tema anahtarlı yönetim aracı.

**Referans:** onaylı mockup’lar (`yon-2-pano`, `yon-2-defter` ve light eşleri).

**İlkeler**
1. Koyu kanvas, saç teli çizgi, honey-gold vurgu, zümrüt canlı/başarı.
2. Masaüstü: tam yükseklik 224px sol sidebar, üst çubuk yok.
3. Mobil: Obsidian header + alt tab bar (`Pano`, `Sipariş`, `Defter`, `Stok`, `Menü`).
4. İş mantığı / API / auth / veri akışı değişmez — yalnızca sunum ve tema.

---

## 2. Tipografi (zorunlu)

| Rol | Font | CSS değişkeni | Kullanım |
|---|---|---|---|
| Display / başlık | **Archivo** | `--font-display` → `--font-archivo` | `h1`, `.pn-display`, `.pn-page-title` |
| Arayüz / gövde | **IBM Plex Sans** | `--font-sans` → `--font-ibm-plex` | gövde, nav, buton, form |
| Rakam / plaka / tutar / metrik | **Space Grotesk** | `--font-mono` → `--font-space-grotesk` | `.pn-mono`, metrik, sipariş no, plaka |

- Rakamlarda her zaman `font-variant-numeric: tabular-nums`.
- Font yükleme: `src/lib/fonts/app-fonts.ts` → `appFontClassName` (`latin` + `latin-ext`).
- **Yasak:** `Inter`, `Cormorant`, `DM Sans`, `JetBrains Mono` doğrudan hardcode.

---

## 3. Tema sistemi

- `html[data-admin-theme="dark"]` varsayılan, `"light"` açık tema.
- Tercih: `localStorage['drs-admin-theme']` = `"dark"` | `"light"`.
- FOUC yok: `src/app/admin/layout.tsx` içindeki senkron boot script boyamadan önce attribute yazar.
- Anahtar üç yerde: masaüstü sidebar altı, mobil Menü çekmecesi, `/admin/ayarlar` Görünüm / Tema.

### Dark token’lar

```
Kanvas     #0D0F0F
Sidebar    #0A0C0C
Kart       #141716 / #1A1E1D
Çizgi      rgba(255,255,255,0.08)
Metin      #F2F3F1
Muted      #8A938F
Honey      #E0A84B
Zümrüt     #34D399
CTA        honey zemin, #14100A yazı
```

### Light token’lar

```
Kanvas     #F6F7F6
Sidebar    #EFEFED  (sağ çizgi 1px #E2E4E1)
Kart       #FFFFFF  (1px rgba(15,20,18,0.08))
Metin      #111413
Secondary  #5C6561
Muted      #7A837F
Honey      #B87D1E / #C48622
Zümrüt     #0F8A5F
CTA        #141817 zemin, beyaz yazı
```

Tek kaynak: `src/app/admin/styles/tokens.css`. Eski `--ad-forest` / `--ad-cream` alias’ları Obsidian primary’ye bağlanır; yeni kod `--ad-primary`, `--ad-gold`, `--ad-bg` kullanır.

**Yarıçap:** 7–8px kontrol, 12px kart.  
**Gölge:** koyuda yok; açıkta çok hafif.

---

## 4. Sınıf sözleşmesi (`pn-*`)

- Korunan sözleşme: `pn-btn`, `pn-card`, `pn-input`, `pn-table`, `pn-badge*`, `pn-page*`, `pn-shell*`, `pn-sidebar`, `pn-nav-*`, `pn-metric*`, `pn-mono`, `pn-display`.
- Yeni pano kalıpları: `pn-kpis`, `pn-kpi`, `pn-ops`, `pn-chart-card`, `pn-feed-card`.
- Stil dosyaları: `src/app/admin/styles/*.css` → `admin.css` yalnızca `@import`.

---

## 5. Mimari

```
src/app/admin/
  layout.tsx                 # html + tema boot + admin.css
  styles/tokens.css          # Dark + Light --ad-* 
  (chrome)/layout.tsx        # AdminChromeFrame
src/components/admin/shell/  # Sidebar, MobileHeader, ThemeSwitcher, profil
src/lib/admin-theme.ts
src/lib/admin-profile.ts
src/app/api/admin/profile    # user_metadata; yazılamazsa istemci localStorage
```

**Nav tek kaynak:** `src/config/admin-nav.ts`.

**Profil:** görünen ad + emoji veya 1–3 harf avatar + Obsidian palet. Fotoğraf yükleme yok.

---

## 6. Kabuk davranışı

| Breakpoint | Davranış |
|---|---|
| ≥1280px | Sticky 224px sidebar (tam yükseklik). Üst çubuk yok. |
| <1280px | Mobil header; hamburger → drawer (tema + profil); alt tab bar |

Sidebar `position: sticky; top: 0; height: 100vh` — kaydırmada sıçrama olmasın diye üst çubuk yüksekliği yok.

---

## 7. Defter arama (korunan davranış)

- Yazarken debounce / otomatik DB yok.
- Yalnızca **Enter** veya **Ara**.
- `searchFocusedRef` odak koruması durur.
- `Tümü` + sorgu → bugüne kadar tüm günler.
- Mobilde arama satırı tam genişlik.
- Masaüstü plaka: TR mavi şerit rozet. Mobil: Seçenek C kartlar, Dark + Light token.

---

## 8. Dokunulmaz sınırlar

| Alan | Kural |
|---|---|
| API route’lar `/api/admin/**` | Davranış / auth / şema değiştirme — UI fetch aynı (profil metadata hariç yeni uç) |
| `requireAdmin` / `getCurrentAdmin` | Koru |
| Vitrin, goldylium, Telegram bot komutları | **Hiç dokunma** |
| `npm run build` | **Yasak** → `npx next build` |

---

## 9. PR / commit

- Branch: `cursor/<slug>-9dec`
- Commit: `feat(admin-ui): …`
- Base: `main`
- Kanıt: `npx tsc --noEmit` + `npx next build`
