// ═══════════════════════════════════════════════════════════════
// Vitrin ürün kartı — ton ve tat notu (veri kaynağından, uydurma yok)
// ═══════════════════════════════════════════════════════════════

import type { ProductCardTone } from '@/components/brand-ui/types'
import type { Product } from '@/types'

const TONES: ProductCardTone[] = ['sand', 'sage', 'lavender', 'honey']

type ToneProduct = Pick<Product, 'id' | 'slug'> & {
  category?: { slug: string } | null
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

/** Tat notu: yalnızca short_desc doluysa; long_desc / ürün adından türetilmez */
export function getProductTasteNote(product: Product): string | undefined {
  const raw = product.short_desc?.trim() ?? ''
  if (!raw) return undefined
  return raw
}