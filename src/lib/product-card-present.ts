// ═══════════════════════════════════════════════════════════════
// Vitrin ürün kartı — ton ve nötr alt satır (kategori · gramaj)
// Tat notu bu aşamada gösterilmez (short_desc tanıtım metni içerir).
// ═══════════════════════════════════════════════════════════════

import type { ProductCardTone } from '@/components/brand-ui/types'
import { introPackageMetaLine, isIntroPackageSlug } from '@/lib/intro-packages'
import type { Product, ProductVariant, ProductWithRelations } from '@/types'
import { getVariantDisplayLabel, variantSizeGrams } from '@/types'

const TONES: ProductCardTone[] = ['sand', 'sage', 'lavender', 'honey']

type ToneProduct = Pick<Product, 'id' | 'slug'> & {
  category?: { slug: string; name?: string } | null
}

/** Kategori / slug'a göre kart arka plan tonu — deterministik */
export function getProductCardTone(product: ToneProduct): ProductCardTone {
  const cat = product.category?.slug ?? ''
  if (cat.includes('lavanta') || cat.includes('lavender')) return 'lavender'
  if (cat.includes('cam') || cat.includes('pine') || cat.includes('cekik')) return 'sage'
  if (cat.includes('signature') || cat.includes('superblend') || cat.includes('karisim')) {
    return 'honey'
  }

  let hash = 0
  const key = product.slug || product.id
  for (let i = 0; i < key.length; i++) {
    hash = (hash + key.charCodeAt(i) * (i + 1)) % 997
  }
  return TONES[hash % TONES.length] ?? 'sand'
}

function variantSortKey(variant: ProductVariant): number {
  const grams = variantSizeGrams(variant)
  if (grams !== null) return grams
  const ml = variant.volume_ml
  if (ml !== null && ml !== undefined) {
    const n = Math.round(Number(ml))
    if (Number.isFinite(n) && n > 0) return n
  }
  return Number.POSITIVE_INFINITY
}

function variantGramLabels(variants: ProductVariant[]): string[] {
  const active = variants.filter((v) => v.is_active !== false)
  const sorted = [...active].sort((a, b) => variantSortKey(a) - variantSortKey(b))
  const distinct: string[] = []
  for (const v of sorted) {
    const l = getVariantDisplayLabel(v)
    if (!distinct.includes(l)) distinct.push(l)
  }
  return distinct
}

/** Kart alt satırı: `Kategori · 355 g / 850 g` — tek varyant `Standart` ise gramaj yazılmaz */
export function getProductCardMetaLine(
  product: ProductWithRelations,
  categoryOverride?: string | null
): string {
  if (isIntroPackageSlug(product.slug)) return introPackageMetaLine()

  const category = (categoryOverride ?? product.category?.name ?? '').trim()
  const grams = variantGramLabels(product.variants ?? [])
  let sizePart = ''
  if (grams.length === 1 && grams[0] === 'Standart') {
    sizePart = ''
  } else {
    sizePart = grams.filter((g) => g !== 'Standart' || grams.length > 1).join(' / ')
  }
  return [category, sizePart].filter(Boolean).join(' · ')
}