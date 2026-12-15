// ═══════════════════════════════════════════════════════════════
// Parfüm vitrin meta — koku ailesi ve kısa özet (slug bazlı yedek)
// DB açıklamasından "Koku Tipi" çıkarımı mümkünse önceliklidir.
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'

/** Prototip filtreleriyle uyumlu aile etiketleri */
export const GOLDYLIUM_FRAGRANCE_FAMILIES = [
  'Tümü',
  'Çiçeksi',
  'Odunsu',
  'Ferah',
  'Oryantal',
  'Meyvemsi',
  'Amber',
] as const

export type GoldyliumFragranceFamily = (typeof GOLDYLIUM_FRAGRANCE_FAMILIES)[number]

const FAMILY_BY_SLUG: Record<string, GoldyliumFragranceFamily> = {
  'flame-petal-kadin-parfumu-50-ml': 'Çiçeksi',
  'celestial-silk-kadin-parfumu-50-ml': 'Oryantal',
  'layali-zahra-kadin-parfumu-50-ml': 'Oryantal',
  'sands-of-fire-erkek-parfumu-50-ml': 'Oryantal',
  'jannat-arz-erkek-parfumu-50-ml': 'Meyvemsi',
  'sovereign-veil-erkek-parfumu-50-ml': 'Ferah',
  'saffron-no-540-unisex-parfum-50-ml': 'Odunsu',
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function extractFragranceFamilyFromText(text: string): GoldyliumFragranceFamily | null {
  const m = text.match(/Koku Tipi:\s*([^<]+)/i)
  if (!m) return null
  const raw = m[1].split(/[–\-—|]/)[0]?.trim() ?? ''
  for (const fam of GOLDYLIUM_FRAGRANCE_FAMILIES) {
    if (fam !== 'Tümü' && raw.toLowerCase().includes(fam.toLowerCase())) return fam
  }
  if (/çiçek/i.test(raw)) return 'Çiçeksi'
  if (/odun/i.test(raw)) return 'Odunsu'
  if (/ferah|aromatik/i.test(raw)) return 'Ferah'
  if (/oryantal|amber/i.test(raw)) return 'Oryantal'
  if (/meyve/i.test(raw)) return 'Meyvemsi'
  return null
}

export function getProductFragranceFamily(product: ProductWithRelations): GoldyliumFragranceFamily {
  const fromSlug = FAMILY_BY_SLUG[product.slug]
  if (fromSlug) return fromSlug
  const desc = product.short_desc ?? product.description ?? ''
  const fromText = extractFragranceFamilyFromText(stripHtml(desc))
  if (fromText) return fromText
  const cat = product.category?.name ?? ''
  if (/kadın/i.test(cat)) return 'Çiçeksi'
  if (/erkek/i.test(cat)) return 'Odunsu'
  return 'Oryantal'
}

export function perfumeDisplayName(product: ProductWithRelations): string {
  return product.name.replace(/\s*(Kadın|Erkek|Unisex)\s*Parfüm(ü|u)?\s*\d*\s*ml\.?/gi, '').trim() ||
    product.name
}

export function perfumeHeroBlurb(product: ProductWithRelations): string {
  const short = product.short_desc?.trim()
  if (short && short.length < 220) return stripHtml(short)
  const plain = stripHtml(product.description ?? '')
  const first = plain.split(/(?<=[.!?])\s+/)[0]
  return first?.slice(0, 200) ?? 'Eau de parfum · 50 ml'
}