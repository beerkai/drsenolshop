// ═══════════════════════════════════════════════════════════════
// Hero / banner alt — tasarım yer tutucularını bilgilendirici metne çevirir
// seasonal-banners.ts kayıtlarına dokunmadan runtime'da düzeltir.
// ═══════════════════════════════════════════════════════════════

import type { HeroImage, HeroProps } from '@/types/hero'
import { homeHeroProps } from '@/lib/cms/home-page'

const DESIGN_PLACEHOLDER_ALT =
  /kahraman|üstte\s+metin|altta\s+ürün|başlık alanı|layout|placeholder/i

function isDesignPlaceholderAlt(alt: string | undefined | null): boolean {
  const v = (alt ?? '').trim()
  if (!v) return true
  return DESIGN_PLACEHOLDER_ALT.test(v)
}

function resolveHeroImageAlt(image: HeroImage, fallbackAlt: string): HeroImage {
  const alt = isDesignPlaceholderAlt(image.alt) ? fallbackAlt : image.alt.trim()
  return { ...image, alt }
}

/** applyHomeHeroBannerSlots sonrası çağrılır — DB/admin yer tutucu alt'ları da kapsar */
export function withInformativeHeroAlts(hero: HeroProps): HeroProps {
  const desktopFallback = homeHeroProps.image.alt
  const mobileFallback = homeHeroProps.imageMobile?.alt ?? desktopFallback

  return {
    ...hero,
    image: resolveHeroImageAlt(hero.image, desktopFallback),
    imageMobile: hero.imageMobile
      ? resolveHeroImageAlt(hero.imageMobile, mobileFallback)
      : resolveHeroImageAlt(hero.image, mobileFallback),
  }
}