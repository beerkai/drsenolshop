// ═══════════════════════════════════════════════════════════════
// Ana sayfa açılışı — aynı anda tek görünüm
// Varsayılan Saitabat. Yılbaşı görseli yalnız kampanya penceresi
// ve görsel anahtarı açıkken. Matcha / Signature yapılandırmayla.
// ═══════════════════════════════════════════════════════════════

import { getCampaignConfig, isCampaignActive, type CampaignConfig } from '@/lib/campaign'

export type HomeHeroId = 'saitabat' | 'kis' | 'matcha' | 'signature'
export type HomeHeroLocale = 'tr' | 'en'

export const HOME_HERO_IDS: HomeHeroId[] = ['saitabat', 'kis', 'matcha', 'signature']

/** Menü imzası viewBox 392×177. */
export const SIGNATURE_RATIO = { width: 392, height: 177 } as const

export const HEADER_METRICS = {
  logoDesktop: 117,
  logoMobile: 95,
  logoNarrow: 84,
  barDesktop: 86,
  barMobile: 63,
  noticeDesktop: 34,
  noticeMobile: 30,
  tool: 44,
} as const

/** Organization / favicon kare görseli — imza SVG'sinden ayrı. */
export const ORGANIZATION_LOGO_PATH = '/brand/drsenol-icon.png'

/** Header'daki tek ana sayfa bağlantısının erişilebilir adı. */
export const HOME_LINK_LABEL = 'Dr. Şenol Shop – Ana sayfa'

export type HomeHeroImage = {
  src: string
  width: number
  height: number
}

export type HomeHeroSpec = {
  id: HomeHeroId
  locale: HomeHeroLocale
  eyebrow: string
  eyebrowLang: 'tr' | 'en'
  titleBefore: string
  titleAccent: string
  /** Mobilde başlık tek satır (Matcha / Signature). */
  accentInline: boolean
  subtitle: string
  primaryHref: string
  primaryLabel: string
  secondaryHref: string
  secondaryLabel: string
  imageAlt: string
  desktop: HomeHeroImage
  /** null ise tek görsel; masaüstü ve mobil ayrı inmez. */
  mobile: HomeHeroImage | null
}

export type HomeHeroResolveOptions = {
  now?: number
  /** NEXT_PUBLIC_HOME_HERO. Boş / auto = kampanyaya göre. */
  preference?: string | null
  /** false ise yılbaşı görseli kapalı (NEXT_PUBLIC_CAMPAIGN_HERO veya SEASONAL_THEME). */
  campaignHeroEnabled?: boolean
  config?: CampaignConfig
}

const SAITABAT_DESKTOP: HomeHeroImage = {
  src: '/headers/saitabat-desktop.webp',
  width: 2400,
  height: 1032,
}

const SAITABAT_MOBILE: HomeHeroImage = {
  src: '/headers/saitabat-mobile.webp',
  width: 1200,
  height: 675,
}

/** CDN önbelleği — yalnız yılbaşı header görselleri (?v= ile ikisi aynı). */
const KIS_HEADER_ASSET_VERSION = '20261216'

const KIS_DESKTOP: HomeHeroImage = {
  src: `/headers/yilbasi-desktop.webp?v=${KIS_HEADER_ASSET_VERSION}`,
  width: 2400,
  height: 1000,
}

const KIS_MOBILE: HomeHeroImage = {
  src: `/headers/yilbasi-mobile.webp?v=${KIS_HEADER_ASSET_VERSION}`,
  width: 960,
  height: 1200,
}

const MATCHA_DESKTOP: HomeHeroImage = {
  src: '/headers/matcha-desktop.webp',
  width: 2880,
  height: 1498,
}

const MATCHA_MOBILE: HomeHeroImage = {
  src: '/headers/matcha-mobile.webp',
  width: 1600,
  height: 2000,
}

const SIGNATURE_DESKTOP: HomeHeroImage = {
  src: '/headers/signature-desktop.webp',
  width: 2400,
  height: 750,
}

const SIGNATURE_MOBILE: HomeHeroImage = {
  src: '/headers/signature-mobile.webp',
  width: 1200,
  height: 504,
}

function readEnvFlag(name: string): string | undefined {
  const value = process.env[name]?.trim().toLowerCase()
  return value || undefined
}

export function isCampaignHeroEnabled(): boolean {
  const hero = readEnvFlag('NEXT_PUBLIC_CAMPAIGN_HERO')
  if (hero === '0' || hero === 'false' || hero === 'off') return false
  const seasonal = readEnvFlag('NEXT_PUBLIC_SEASONAL_THEME')
  if (seasonal === '0' || seasonal === 'false' || seasonal === 'off') return false
  return true
}

function readPreference(): string | null {
  const raw = process.env.NEXT_PUBLIC_HOME_HERO?.trim().toLowerCase()
  return raw || null
}

function normalizePreference(raw: string | null | undefined): HomeHeroId | 'auto' {
  if (!raw || raw === 'auto' || raw === 'default') return 'auto'
  if (raw === 'saitabat' || raw === 'kis' || raw === 'matcha' || raw === 'signature') return raw
  if (raw === 'kış' || raw === 'kis' || raw === 'yilbasi' || raw === 'yılbaşı') return 'kis'
  return 'auto'
}

export function resolveHomeHeroId(options: HomeHeroResolveOptions = {}): HomeHeroId {
  const now = options.now ?? Date.now()
  const config = options.config ?? getCampaignConfig()
  const enabled = options.campaignHeroEnabled ?? isCampaignHeroEnabled()
  const preference = normalizePreference(
    options.preference === undefined ? readPreference() : options.preference,
  )
  const campaignOn = enabled && isCampaignActive(now, config)

  if (preference === 'matcha' || preference === 'signature' || preference === 'saitabat') {
    return preference
  }
  if (preference === 'kis') return campaignOn ? 'kis' : 'saitabat'
  return campaignOn ? 'kis' : 'saitabat'
}

/**
 * İstemci saati, geri sayımla aynı `isCampaignActive(now)` kararını kullanır.
 * Önbelleğe yazılmış sunucu görünümü bitişten sonra Saitabat'a döner;
 * istemci hâlâ penceredeyse yılbaşı görseli açılır. Matcha/Signature kilitliyse korunur.
 */
export function reconcileHomeHeroId(
  _serverId: HomeHeroId,
  clientNow: number,
  options: Omit<HomeHeroResolveOptions, 'now'> = {},
): HomeHeroId {
  return resolveHomeHeroId({ ...options, now: clientNow })
}

/** Üretilme anı ile şimdiki an farklı açılış seçiyorsa önbellek bayat. */
export function homeOpeningCacheIsStale(
  generatedAt: number,
  now: number,
  options: Omit<HomeHeroResolveOptions, 'now'> = {},
): boolean {
  return resolveHomeHeroId({ ...options, now: generatedAt }) !== resolveHomeHeroId({ ...options, now })
}

/**
 * ISR tavanı. Kampanya bitişine kalan süre 60 sn'den kısaysa o kadar,
 * bittiyse evergreen 3600. Sayfa `revalidate = 60` bu tavanı kullanır.
 */
export function homeOpeningRevalidateSeconds(
  now: number,
  options: Omit<HomeHeroResolveOptions, 'now'> = {},
): number {
  const config = options.config ?? getCampaignConfig()
  const end = Date.parse(config.endsAt)
  if (!Number.isFinite(end)) return 3600
  const remaining = Math.ceil((end - now) / 1000)
  if (remaining <= 0) return 3600
  return Math.max(1, Math.min(60, remaining))
}

type Copy = Omit<HomeHeroSpec, 'id' | 'locale' | 'desktop' | 'mobile'>

const COPY: Record<HomeHeroLocale, Record<HomeHeroId, Copy>> = {
  tr: {
    saitabat: {
      eyebrow: 'Bursa · 1985’ten beri',
      eyebrowLang: 'tr',
      titleBefore: 'Saitabat’tan cam kavanozda ham bal',
      titleAccent: '',
      accentInline: false,
      subtitle:
        'Kestanenin burukluğundan çamın reçinemsi tadına, damak zevkinize uygun balı bulun.',
      primaryHref: '/kategori/bal',
      primaryLabel: 'Balları keşfet',
      secondaryHref: '/hikaye',
      secondaryLabel: 'Hikâyemiz',
      imageAlt: 'Çiçekler arasında Dr. Şenol bal kavanozları',
    },
    kis: {
      eyebrow: 'Yılbaşı seçkisi',
      eyebrowLang: 'tr',
      titleBefore: 'Kış seçkisi',
      titleAccent: 'hediye ve tadım setleri',
      accentInline: false,
      subtitle: 'Kahvaltıyı paylaşacağınız kişiye bu kez en sevdiği balı hediye edin.',
      primaryHref: '/urun/kis-isigi-yilbasi',
      primaryLabel: 'Seçkiyi keşfet',
      secondaryHref: '/kategori/bal',
      secondaryLabel: 'Tüm ballar',
      imageAlt:
        'Dr. Şenol Kış Işığı seçkisindeki Superblend 5, Matcha Blend, Wild Saffron Blend ve Vitalis Chestnut+ kavanozları',
    },
    matcha: {
      eyebrow: 'Signature Series · 355 g',
      eyebrowLang: 'en',
      titleBefore: 'Matcha',
      titleAccent: 'Blend',
      accentInline: true,
      subtitle: 'Matchanın hafif otsu tadı, çiçek balının yumuşak tatlılığıyla buluşuyor.',
      primaryHref: '/urun/matcha-blend',
      primaryLabel: 'Matcha’yı incele',
      secondaryHref: '/kategori/signature',
      secondaryLabel: 'Tüm seri',
      imageAlt: 'Yeşil fonda Dr. Şenol Matcha Blend kavanozu',
    },
    signature: {
      eyebrow: 'Dr. Şenol · Özel karışımlar',
      eyebrowLang: 'tr',
      titleBefore: 'Signature',
      titleAccent: 'Series',
      accentInline: false,
      subtitle: 'Zencefil, safran ve propolisle hazırlanan karışımları keşfedin.',
      primaryHref: '/kategori/signature',
      primaryLabel: 'Seriyi keşfet',
      secondaryHref: '/urun/signature-collection-6-in-1',
      secondaryLabel: 'Altılı paket',
      imageAlt: 'Altı farklı Dr. Şenol Signature karışımı',
    },
  },
  en: {
    saitabat: {
      eyebrow: 'Bursa · Since 1985',
      eyebrowLang: 'en',
      titleBefore: 'From Saitabat',
      titleAccent: 'to your table.',
      accentInline: false,
      subtitle: 'From chestnut’s bitter edge to pine’s resin, find the honey that fits your palate.',
      primaryHref: '/kategori/bal',
      primaryLabel: 'Explore honeys',
      secondaryHref: '/hikaye',
      secondaryLabel: 'Our story',
      imageAlt: 'Chestnut, pine and lavender honey jars in a Saitabat meadow',
    },
    kis: {
      eyebrow: 'New Year selection',
      eyebrowLang: 'en',
      titleBefore: 'A sweet start',
      titleAccent: 'to the new year.',
      accentInline: false,
      subtitle: 'Give someone their favourite honey to share at breakfast.',
      primaryHref: '/urun/kis-isigi-yilbasi',
      primaryLabel: 'Explore the selection',
      secondaryHref: '/kategori/bal',
      secondaryLabel: 'All honeys',
      imageAlt:
        'Dr. Şenol Kış Işığı seçkisindeki Superblend 5, Matcha Blend, Wild Saffron Blend ve Vitalis Chestnut+ kavanozları',
    },
    matcha: {
      eyebrow: 'Signature Series · 355 g',
      eyebrowLang: 'en',
      titleBefore: 'Matcha',
      titleAccent: 'Blend',
      accentInline: true,
      subtitle: 'Matcha’s light herbal note meets the soft sweetness of flower honey.',
      primaryHref: '/urun/matcha-blend',
      primaryLabel: 'View Matcha',
      secondaryHref: '/kategori/signature',
      secondaryLabel: 'The series',
      imageAlt: 'Dr. Şenol Matcha Blend jar on a green ground',
    },
    signature: {
      eyebrow: 'Dr. Şenol · Signature blends',
      eyebrowLang: 'en',
      titleBefore: 'Signature',
      titleAccent: 'Series',
      accentInline: false,
      subtitle: 'Blends prepared with ginger, saffron and propolis.',
      primaryHref: '/kategori/signature',
      primaryLabel: 'Explore the series',
      secondaryHref: '/urun/signature-collection-6-in-1',
      secondaryLabel: 'Six-jar set',
      imageAlt: 'Six different Dr. Şenol Signature blends',
    },
  },
}

const IMAGES: Record<HomeHeroId, { desktop: HomeHeroImage; mobile: HomeHeroImage | null }> = {
  saitabat: { desktop: SAITABAT_DESKTOP, mobile: SAITABAT_MOBILE },
  kis: { desktop: KIS_DESKTOP, mobile: KIS_MOBILE },
  matcha: { desktop: MATCHA_DESKTOP, mobile: MATCHA_MOBILE },
  signature: { desktop: SIGNATURE_DESKTOP, mobile: SIGNATURE_MOBILE },
}

export function getHomeHeroSpec(id: HomeHeroId, locale: HomeHeroLocale = 'tr'): HomeHeroSpec {
  const images = IMAGES[id]
  return {
    id,
    locale,
    ...COPY[locale][id],
    desktop: images.desktop,
    mobile: images.mobile,
  }
}

/** Yalnız seçilen görselin adresleri. Küçük katalog thumb’ı yok. */
export function heroAssetSrcs(spec: HomeHeroSpec): string[] {
  const srcs = [spec.desktop.src]
  if (spec.mobile && spec.mobile.src !== spec.desktop.src) srcs.push(spec.mobile.src)
  return srcs
}

export function resolveHomeOpening(
  locale: HomeHeroLocale,
  options: HomeHeroResolveOptions = {},
): HomeHeroSpec {
  return getHomeHeroSpec(resolveHomeHeroId(options), locale)
}

export const STORY_CARD_IMAGES = {
  flora: {
    src: '/blog/ham-bal-cesitleri-turkiye-rehberi/cover-ham-bal-cesitleri_1600x900.webp',
    width: 1200,
    height: 675,
  },
  analiz: {
    src: '/blog/gercek-bal-nasil-anlasilir-laboratuvar/cover-bal-ve-analiz-raporu_1600x900.webp',
    width: 1200,
    height: 675,
  },
} as const
