// ═══════════════════════════════════════════════════════════════
// Çoklu marka — kiracı kimlikleri (shop tenant)
// products.brand alanı ürün hattı değil, mağaza markasıdır (migration 0031).
// ═══════════════════════════════════════════════════════════════

export const BRAND_IDS = ['drsenol', 'goldylium'] as const
export type BrandId = (typeof BRAND_IDS)[number]

export function isBrandId(value: string | null | undefined): value is BrandId {
  return value === 'drsenol' || value === 'goldylium'
}