// ═══════════════════════════════════════════════════════════════
// Statik banner yolları — public/banners (env ile tam URL override)
// ═══════════════════════════════════════════════════════════════

import { isSeasonalThemeActive } from '@/lib/campaign'
import { isUploadedEditorialSrc } from '@/lib/cms/editorial-slots'
import type { HeroImage, HeroProps } from '@/types/hero'

export interface BannerAsset {
  src: string
  width: number
  height: number
  alt: string
}

const BANNERS = {
  xmasHeroDesktop: '/banners/xmas-hero-desktop_1920x800_1864.webp',
  xmasHeroMobile: '/banners/xmas-hero-mobile_1080x1350_fdfb.webp',
  homeHeroDesktop: '/banners/home-hero-desktop_1920x800_4f50.webp',
  homeHeroMobile: '/banners/home-hero-mobile_1080x1350_3744.webp',
  seckiGift: '/banners/xmas-yeni-yil-seckisi-gift_1600x1200_b04f.webp',
  categoryHamBal: '/banners/category-ham-bal_1600x500_28d1.webp',
  categorySuperblend: '/banners/category-superblend_1600x500_0228.webp',
  categoryGoldylium: '/banners/category-goldylium-parfum_1600x500_754f.webp',
} as const

function envBannerUrl(name: string): string | undefined {
  const v = process.env[name]?.trim()
  return v ? v : undefined
}

function resolveBannerSrc(staticPath: string, envOverride?: string): string {
  const fromEnv = envOverride ? envBannerUrl(envOverride) : undefined
  if (fromEnv) {
    if (fromEnv.startsWith('http://') || fromEnv.startsWith('https://') || fromEnv.startsWith('/')) {
      return fromEnv
    }
    return `/${fromEnv.replace(/^\/+/, '')}`
  }
  return staticPath
}

export function getHomeHeroBannerAssets(now = Date.now()): {
  desktop: BannerAsset
  mobile: BannerAsset
} {
  const seasonal = isSeasonalThemeActive(now)
  if (seasonal) {
    return {
      desktop: {
        src: resolveBannerSrc(BANNERS.xmasHeroDesktop, 'NEXT_PUBLIC_BANNER_HERO_DESKTOP_URL'),
        width: 1920,
        height: 800,
        alt: 'Yılbaşı döneminde Dr. Şenol ham bal ve arı ürünleri — ürünler görselin sağında',
      },
      mobile: {
        src: resolveBannerSrc(BANNERS.xmasHeroMobile, 'NEXT_PUBLIC_BANNER_HERO_MOBILE_URL'),
        width: 1080,
        height: 1350,
        alt: 'Mobil kahraman: ürünler altta, üstte başlık alanı için boş alan',
      },
    }
  }
  return {
    desktop: {
      src: resolveBannerSrc(BANNERS.homeHeroDesktop, 'NEXT_PUBLIC_BANNER_HERO_DESKTOP_URL'),
      width: 1920,
      height: 800,
      alt: 'Dr. Şenol ham bal, Superblend ve Goldylium ürünleri — sağda ürün vitrini',
    },
    mobile: {
      src: resolveBannerSrc(BANNERS.homeHeroMobile, 'NEXT_PUBLIC_BANNER_HERO_MOBILE_URL'),
      width: 1080,
      height: 1350,
      alt: 'Mobil anasayfa kahramanı — üstte metin, altta ürün görseli',
    },
  }
}

export function getSeckiSectionBanner(): BannerAsset {
  return {
    src: resolveBannerSrc(BANNERS.seckiGift, 'NEXT_PUBLIC_BANNER_SECKI_URL'),
    width: 1600,
    height: 1200,
    alt: 'Yeni yıl hediye seçkisi — bal ve karışım ürünleri',
  }
}

const CATEGORY_BANNER_BY_SLUG: Record<string, keyof typeof BANNERS> = {
  'ari-urunleri-bal': 'categoryHamBal',
  'ari-urunleri-karisimlar': 'categorySuperblend',
  kozmetik: 'categoryGoldylium',
  'kozmetik-kadin-parfumleri': 'categoryGoldylium',
  'kozmetik-erkek-parfumleri': 'categoryGoldylium',
  'kozmetik-unisex-parfumler': 'categoryGoldylium',
}

const CATEGORY_ALT: Record<string, string> = {
  'ari-urunleri-bal': 'Ham bal kategorisi — kavanozlar banner görselinin sağında',
  'ari-urunleri-karisimlar': 'Superblend karışım ürünleri kategori başlığı',
  kozmetik: 'Goldylium parfüm koleksiyonu kategori görseli',
  'kozmetik-kadin-parfumleri': 'Goldylium kadın parfümleri kategori görseli',
  'kozmetik-erkek-parfumleri': 'Goldylium erkek parfümleri kategori görseli',
  'kozmetik-unisex-parfumler': 'Goldylium unisex parfümler kategori görseli',
}

export function getCategoryBannerAsset(categorySlug: string | null | undefined): BannerAsset | null {
  if (!categorySlug) return null
  const key = CATEGORY_BANNER_BY_SLUG[categorySlug.trim().toLowerCase()]
  if (!key) return null
  const path = BANNERS[key]
  const envKey =
    key === 'categoryHamBal'
      ? 'NEXT_PUBLIC_BANNER_CATEGORY_HAM_BAL_URL'
      : key === 'categorySuperblend'
        ? 'NEXT_PUBLIC_BANNER_CATEGORY_SUPERBLEND_URL'
        : 'NEXT_PUBLIC_BANNER_CATEGORY_GOLDYLIUM_URL'
  return {
    src: resolveBannerSrc(path, envKey),
    width: 1600,
    height: 500,
    alt: CATEGORY_ALT[categorySlug.trim().toLowerCase()] ?? 'Kategori başlık görseli',
  }
}

export function isPublicBannerSrc(src: string | null | undefined): boolean {
  const v = (src ?? '').trim()
  return v.includes('/banners/')
}

/** CMS’te özel hero yüklenmediyse kampanya / evergreen statik görselleri uygular */
export function applyHomeHeroBannerSlots(hero: HeroProps, now = Date.now()): HeroProps {
  if (isUploadedEditorialSrc(hero.image.src)) return hero
  const { desktop, mobile } = getHomeHeroBannerAssets(now)
  const toHeroImage = (b: BannerAsset): HeroImage => ({ src: b.src, alt: b.alt })
  return {
    ...hero,
    image: toHeroImage(desktop),
    imageMobile: toHeroImage(mobile),
  }
}