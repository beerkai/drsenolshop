// ═══════════════════════════════════════════════════════════════
// Mağaza GET /api/products — vitrin dışı kozmetik sızıntısını engelle
// ═══════════════════════════════════════════════════════════════

import { getAllCategories } from './categories'
import { INTRO_CATEGORY_SLUG } from '@/lib/intro-packages'
import { getStorefrontHiddenCategorySlugSet } from './goldylium-storefront-exit'

export type StorefrontProductsApiGate = 'return_empty' | 'proceed'

/** Saf karar — unit test için inject edilebilir */
export function evaluateStorefrontProductsApiQuerySync(
  categorySlug: string | undefined,
  categoryTree: string | undefined,
  hiddenSlugs: Set<string>,
  knownCategorySlugs: Set<string>,
): StorefrontProductsApiGate {
  if (categoryTree && hiddenSlugs.has(categoryTree)) return 'return_empty'
  if (categorySlug && hiddenSlugs.has(categorySlug)) return 'return_empty'

  if (categorySlug && !knownCategorySlugs.has(categorySlug)) return 'return_empty'
  if (categoryTree && !knownCategorySlugs.has(categoryTree)) return 'return_empty'

  return 'proceed'
}

export async function evaluateStorefrontProductsApiQuery(
  categorySlug: string | undefined,
  categoryTree: string | undefined,
): Promise<StorefrontProductsApiGate> {
  const [hiddenSlugs, categories] = await Promise.all([
    getStorefrontHiddenCategorySlugSet(),
    getAllCategories(),
  ])
  const known = new Set(categories.map((c) => c.slug))
  known.add(INTRO_CATEGORY_SLUG)
  return evaluateStorefrontProductsApiQuerySync(categorySlug, categoryTree, hiddenSlugs, known)
}