// Ürün detay akordeon içerikleri — uydurma iddia yok

import type { ProductLabels } from '@/lib/cms/product-labels'
import type { ProductWithRelations } from '@/types'

const HONEY_CATEGORY_SLUGS = new Set(['ham-bal', 'bal', 'ballar', 'ari-urunleri'])

export function isHoneyCategoryProduct(product: ProductWithRelations): boolean {
  const catSlug = product.category?.slug?.trim().toLowerCase() ?? ''
  if (HONEY_CATEGORY_SLUGS.has(catSlug)) return true
  if (catSlug.includes('bal')) return true
  const name = product.category?.name?.toLowerCase() ?? ''
  if (name.includes('bal')) return true
  return product.slug.endsWith('-bali')
}

export function productStorageAccordionContent(
  product: ProductWithRelations,
  labels: ProductLabels,
): { title: string; content: string } | null {
  if (isHoneyCategoryProduct(product)) {
    return {
      title: labels.accordionStorageTitle,
      content: labels.accordionStorageBody,
    }
  }
  // Şemada ayrı saklama alanı yok; bal dışı ürünlerde panel göstermeyiz
  return null
}