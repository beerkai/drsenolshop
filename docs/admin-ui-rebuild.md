# Admin UI Rebuild — Vizyon, Token, Bileşen, Kurallar

> **Kapsam:** yalnızca `/admin/**`  
> **Dokunulmaz:** vitrin (`/[locale]/**`), `goldylium`, Telegram komutları (`/yeni`, `/durum`, `/stok`, `/ozet`)  
> **Doğrulama:** `npx tsc --noEmit` + `npx next build` — **asla** `npm run build`

Bu doküman, Admin panelinin sıfırdan yeniden tasarımını başka ajanların aynı vizyonla sürdürebilmesi için tek kaynaktır.

---

## 1. Vizyon

**İsim:** Lab Console — Dr. Şenol Shop’un “honey scientist / atelier” kimliğine yakışan, rafine modern bir yönetim aracı.

**Referans his:** `/admin/giris` sayfasının temiz, sakin, modern kart dili.  
**Değil:** koyu terminal teması, mono uppercase çığlık butonlar, sharp-zero radius editorial, çift katmanlı “tema override” yığını.

**İlkeler**
1. Sakin zemin, güçlü tipografi, az gölge.
2. Forest yeşili marka sinyali (üst çubuk + primary CTA).
3. Altın yalnızca vurgu — asla ana yüzey veya ana metin rengi değil.
4. Masaüstü: sticky sidebar + sticky topbar. Mobil: hamburger + alt tab bar.
5. İş mantığı / API / auth / veri akışı değişmez — sadece sunum.

---

## 2. Tipografi (zorunlu)

| Rol | Font | CSS değişkeni | Kullanım |
|---|---|---|---|
| Display / başlık | **Archivo** | `--font-display` → `--font-archivo` | `h1`, `.pn-display`, `.pn-page-title` |
| Arayüz / gövde | **IBM Plex Sans** | `--font-sans` → `--font-ibm-plex` | gövde, nav, buton, form |
| Rakam / plaka / tutar / metrik | **Space Grotesk** | `--font-mono` → `--font-space-grotesk` | `.pn-mono`, metrik değer, sipariş no, plaka |

- Rakamlarda her zaman `font-variant-numeric: tabular-nums`.
- Font yükleme: `src/lib/fonts/app-fonts.ts` → `appFontClassName` (admin `layout.tsx` html class).
- **Yasak:** `Inter`, `Cormorant`, `DM Sans`, `JetBrains Mono`, `system-ui` doğrudan hardcode.
- Eski alias’lar (`--font-inter`, `--font-cormorant`, …) globals’ta vardır ama **yeni kodda kullanma** — semantik `--font-display|sans|mono` yaz.

```tsx
// ✅
style={{ fontFamily: 'var(--font-display)' }}
className="pn-mono" // Space Grotesk + tabular-nums

// ❌
style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
```

---

## 3. Renk token’ları (`--ad-*`)

Tek kaynak: `src/app/admin/styles/tokens.css`  
`html:has(.admin-shell)` + `.admin-shell` üzerinde tanımlı (portal/floating menüler için).

```
Zemin
  --ad-bg            #F6F3EC   kağıt
  --ad-surface       #FFFFFF   kart
  --ad-surface-2     #F3F0E8   hover / sunken
  --ad-surface-3     #EBE7DD

Çizgi
  --ad-line-faint    rgba(28,57,45,0.08)
  --ad-line          #D6D2C8
  --ad-line-strong   #B4AFA4

Metin
  --ad-fg            #1A1916
  --ad-fg-muted      #5A564F
  --ad-fg-faint      #8A857C

Marka
  --ad-forest        #1C392D
  --ad-forest-hover  #152C22
  --ad-cream         #FDFBF6
  --ad-primary       = forest
  --ad-on-primary    = cream
  --ad-gold          #D5B17A
  --ad-gold-deep     #AB7340
  --ad-link          = gold-deep

Semantik
  --ad-success / -faint
  --ad-warning / -faint
  --ad-danger  / -faint
  --ad-info    / -faint
  --ad-live / -glow
```

**Yarıçap:** `--ad-radius-sm` 8px · `--ad-radius` 10px · `--ad-radius-lg` 14px · pill 999px  
**Gölge:** `--ad-shadow-sm` / `--ad-shadow` — çok hafif forest tint.

Eski “editorial sharp + altta forest override” çift katmanı **yasak**. Token bir kez tanımlanır.

---

## 4. Sınıf sözleşmesi (`pn-*`)

Mevcut yüzlerce dosya `pn-*` kullanıyor. Rebuild’de:

- **Korunan sözleşme:** `pn-btn`, `pn-card`, `pn-input`, `pn-table`, `pn-badge*`, `pn-page*`, `pn-shell*`, `pn-topbar`, `pn-sidebar`, `pn-nav-*`, `pn-metric*`, `pn-mono`, `pn-display`, `pn-eyebrow` …
- **Anlam:** `pn` = panel (admin design system). Yeni prefix (`ad-*`) ekleme; karmaşa yaratır.
- **Temizlik:** kullanılmayan legacy kurallar, çift override blokları, Inter/Cormorant varsayımları silinir.
- Stil dosyaları: `src/app/admin/styles/*.css` → `admin.css` yalnızca `@import`.

### Temel sınıflar

| Sınıf | Ne işe yarar |
|---|---|
| `.pn-page` | Sayfa dikey ritim (gap) |
| `.pn-page-head` | Başlık + aksiyon satırı |
| `.pn-page-title` / `.pn-display` | Archivo başlık |
| `.pn-eyebrow` | Küçük kicker (Plex, semibold, muted) |
| `.pn-btn` + `primary\|secondary\|ghost\|danger` + `sm` | CTA |
| `.pn-input` / `.pn-select` / `.pn-textarea` / `.pn-label` | Form |
| `.pn-card` / `.pn-card-sm` / `.pn-metric` | Yüzey |
| `.pn-table-wrap` + `.pn-table` | Tablo |
| `.pn-badge-*` | Durum |
| `.pn-mono` | Space Grotesk + tabular |
| `.pn-empty*` | Boş durum |
| `.pn-adm-card*` | Mobil liste kartı |

Sayfa-özel: `.defter-*`, `.ql-*` (seri), print CSS — kendi dosyalarında kalır; token’lara bağlı olur.

---

## 5. Mimari

```
src/app/admin/
  layout.tsx                 # html + appFontClassName + admin.css
  admin.css                  # @import styles/*
  styles/
    tokens.css               # --ad-* tek kaynak
    base.css                 # shell, tipografi, keyframes
    primitives.css           # btn, input, card, table, badge, empty
    chrome.css               # topbar, sidebar, mobile drawer/tabbar
    patterns.css             # page, metric, queue, filter, grids
    features.css             # defter, theme-editor, doors, login extras
  giris/                     # chrome DIŞI
  (chrome)/
    layout.tsx               # AdminChromeFrame
    page.tsx                 # Pano
    ...

src/components/admin/
  shell/                     # TopBar, Sidebar, Mobile*, …
  ui/                        # Button, Badge, DateField, …
  dashboard/                 # MetricCard, WorkQueue, …
  command/ toast/ orders/
```

**Server / Client:** sayfa Server; interactive parça Client. Admin de aynı kurala uyar (`AGENTS.md`).

**Nav tek kaynak:** `src/config/admin-nav.ts` — Sidebar, MobileNav, MobileBottomNav, CommandPalette buradan okur.

---

## 6. Kabuk (chrome) davranışı

| Breakpoint | Davranış |
|---|---|
| ≥1280px | Sticky topbar (forest) + sticky sidebar (232px) + main |
| <1280px | Sidebar gizli; hamburger → drawer; alt tab bar (Pano/Sipariş/Defter/Stok/Menü) |

iOS overflow hack’i `layout.tsx` içindeki `ADMIN_IOS_SHELL` stilinde — sınıf isimleri `pn-shell-*` ile uyumlu kalmalı.

---

## 7. İş sırası (ajan checklist)

### Faz A — Temel (bu PR’nin omurgası)
- [x] Token + tipografi tek kaynak
- [x] `admin.css` modülerleştirme, legacy override yığınını kaldırma
- [x] Shell (TopBar / Sidebar / Mobile) yeni estetik
- [x] Login font/token temizliği
- [x] Ortak primitifler (btn, card, badge, metric, table)
- [x] Pano (`/admin`) yeniden sunum
- [x] Siparişler + Stok başlık/kalıp hizası
- [x] `docs/admin-ui-rebuild.md` (bu dosya)

### Faz B — Yüksek trafik sayfalar
- [x] `/admin/siparisler` + detay
- [x] `/admin/stok`
- [x] `/admin/defter` (+ hafta, arşiv, seri, raporlar) — en büyük yüzey
  - Defter arama: yazarken debounce/otomatik DB yok; yalnızca **Enter** veya **Ara**; `Tümü` + sorgu → cross-date
- [x] `/admin/urunler` + `[id]`
- [x] `/admin/ayarlar`

### Faz C — Kalanlar
- [x] `/admin/musteriler` + `[email]`
- [x] `/admin/gunluk`
- [x] `/admin/site` hub
- [x] `/admin/tema`
- [x] `/admin/gorseller`
- [x] `/admin/seritler`
- [x] `/admin/icerik`
- [x] `/admin/links`
- [x] `/admin/analizler`
- [x] `/admin/vitrin` (sıra)
- [x] `/admin/kategoriler`
- [x] `/admin/yorumlar`
- [x] `/admin/kuponlar`
- [x] `/admin/analitik`
- [x] `/admin/raporlar`
- [x] `/admin/epostalar`
- [x] Legacy CSS / uppercase mono badge / dead grid sınıfları temizliği
- [x] Sticky sidebar + geniş ekran (`pn-page` 1440 + ortala); fadeup yalnızca opacity

Her fazda:
1. Inline `fontFamily: 'var(--font-jetbrains|inter|dm-sans|cormorant)'` → semantik token veya class.
2. `system-ui` başlık hardcode kaldır.
3. Görsel tutarlılık: radius, gölge, spacing token’dan.
4. İş mantığına dokunma.
5. `npx tsc --noEmit` + `npx next build`.

---

## 8. Dokunulmaz sınırlar

| Alan | Kural |
|---|---|
| API route’lar `/api/admin/**` | Davranış / auth / şema değiştirme — UI fetch aynı |
| `requireAdmin` / `getCurrentAdmin` | Koru |
| Supabase sorguları / ledger / stok atomikliği | Koru |
| Vitrin, goldylium, Telegram bot komutları | **Hiç dokunma** |
| `npm run build` | **Yasak** (prod DB script) → `npx next build` |

---

## 9. Görsel dil özeti (hızlı karar)

- Kart: beyaz, 1px `--ad-line-faint`, `--ad-radius-lg`, çok hafif gölge.
- Primary buton: forest zemin, cream yazı, radius 10, **sentence case** (UPPERCASE değil).
- Secondary: beyaz + line; hover’da forest border değil soft surface-2.
- Badge: yumuşak pill, Plex 11–12 / semibold — eski mono uppercase tracking kaldırıldı.
- Metrik değeri: Space Grotesk 28–36, tabular.
- Eyebrow: Plex 11–12, weight 600, muted — JetBrains tracking yok.
- Login grid-bg atmosferi korunabilir; panel gövdesinde abartma.

---

## 10. PR / commit

- Branch: `cursor/<slug>-e1e2` (Cloud Agent suffix)
- Commit: `feat(admin-ui): …` / `refactor(admin-ui): …` / `style(admin-ui): …`
- Base: `main` — merge etme; PR aç.
- Kanıt: `npx tsc --noEmit` + `npx tsx scripts/test-defter.ts` + `npx next build` yeşil; mümkünse login + pano + bir liste ekranı screenshot.

---

## 11. Hızlı “bu dosyayı mı değiştirmeliyim?”

| Soru | Cevap |
|---|---|
| Yeni buton stili? | `styles/primitives.css` + `components/admin/ui/Button.tsx` |
| Yeni renk? | Önce `tokens.css`, sonra kullan |
| Nav maddesi? | `config/admin-nav.ts` |
| Defter kartı? | `styles/features.css` + ilgili client — vitrin/Telegram yok |
| Font eklemek? | Hayır — üçlü set sabit |
| `pn-*` yerine Tailwind? | Hayır — admin sistemi CSS class |
