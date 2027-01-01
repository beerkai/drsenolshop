// ═══════════════════════════════════════════════════════════════
// Vitrin ürün kartı — ton ve nötr alt satır (kategori · gramaj)
// Tat notu bu aşamada gösterilmez (short_desc tanıtım metni içerir).
// ═══════════════════════════════════════════════════════════════

import type { ProductCardTone } from '@/components/brand-ui/types'
import { introPackageMetaLine, isIntroPackageSlug } from '@/lib/intro-packages'
import type { Product, ProductVariant, ProductWithRelations } from '@/types'
import { getVariantDisplayLabel, variantSizeGrams } from '@/types'

type ToneProduct = Pick<Product, 'id' | 'slug'> & {
  category?: { slug: string; name?: string } | null
}

/** Vitrin kartları — tek açık yüzey (fotoğrafla uyum) */
export function getProductCardTone(_product: ToneProduct): ProductCardTone {
  return 'sand'
}

/** `Ad | Alt başlık` formatında DB adını kart başlığı + tek satır alt başlığa ayırır */
export function splitProductCardTitle(name: string): { title: string; subtitle: string | null } {
  const sep = name.indexOf(' | ')
  if (sep === -1) return { title: name, subtitle: null }
  const title = name.slice(0, sep).trim()
  const subtitle = name.slice(sep + 3).trim()
  return { title: title || name, subtitle: subtitle || null }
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