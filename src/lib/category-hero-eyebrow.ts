// ═══════════════════════════════════════════════════════════════
// Kategori hero eyebrow — yalnızca Saitabat / bal kökeni olan gruplar
// ═══════════════════════════════════════════════════════════════

import { collectionHeroEyebrow } from '@/lib/saitabat-provenance'

const SKIP_EYEBROW_ROOT_SLUGS = new Set(['signature', 'kozmetik', 'goldylium'])

/** Rakım ve mahsul ibaresi olmayan vitrinler (Signature, parfüm vb.) */
export function categoryHeroEyebrowForSlug(categorySlug: string | undefined): string | undefined {
  if (!categorySlug) return collectionHeroEyebrow()
  const slug = categorySlug.toLowerCase()
  if (SKIP_EYEBROW_ROOT_SLUGS.has(slug)) return undefined
  if (slug.includes('signature') || slug.includes('superblend') || slug.includes('goldylium')) {
    return undefined
  }
  return collectionHeroEyebrow()
}