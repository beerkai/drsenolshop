// ═══════════════════════════════════════════════════════════════
// Liste hızlı ekle — boy seçimi kuralları
// ═══════════════════════════════════════════════════════════════

import type { ProductVariant, ProductWithRelations } from '@/types'
import { getVariantStock, variantSizeGrams } from '@/types'

export function inStockVariants(product: ProductWithRelations): ProductVariant[] {
  return (product.variants ?? []).filter((v) => {
    if (v.is_active === false) return false
    return getVariantStock(v) > 0
  })
}

/** İki veya daha fazla stoklu gramaj → panel; tek stoklu → tek dokunuş */
export function needsVariantPickerBeforeQuickAdd(product: ProductWithRelations): boolean {
  const stocked = inStockVariants(product)
  if (stocked.length <= 1) return false
  const sizeKeys = new Set(
    stocked.map((v) => {
      const g = variantSizeGrams(v)
      return g !== null ? `g:${g}` : `id:${v.id}`
    })
  )
  return sizeKeys.size > 1
}

export function sortVariantsForPicker(variants: ProductVariant[]): ProductVariant[] {
  return [...variants].sort((a, b) => {
    const ag = variantSizeGrams(a)
    const bg = variantSizeGrams(b)
    if (ag !== null && bg !== null && ag !== bg) return ag - bg
    return (a.display_order ?? 999) - (b.display_order ?? 999)
  })
}