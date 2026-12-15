// ═══════════════════════════════════════════════════════════════
// Mağaza GET /api/products — vitrin dışı kozmetik sızıntısını engelle
// ═══════════════════════════════════════════════════════════════

import { getAllCategories } from './categories'
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from './catalog-scope'
import { getStorefrontHiddenCategorySlugSet } from './goldylium-storefront-exit'
import { isGoldyliumStorefront } from './brand/storefront'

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
  const categories = await getAllCategories()
  const known = new Set(categories.map((c) => c.slug))

  if (isGoldyliumStorefront()) {
    const perfumeSlugs = new Set<string>()
    perfumeSlugs.add(GOLDYLIUM_CATALOG_ROOT_SLUG)
    const root = categories.find((c) => c.slug === GOLDYLIUM_CATALOG_ROOT_SLUG)
    for (const child of categories) {
      if (child.parent_id === root?.id) perfumeSlugs.add(child.slug)
    }
    if (categoryTree && !perfumeSlugs.has(categoryTree)) return 'return_empty'
    if (categorySlug && !perfumeSlugs.has(categorySlug)) return 'return_empty'
    return 'proceed'
  }

  const hiddenSlugs = await getStorefrontHiddenCategorySlugSet()
  return evaluateStorefrontProductsApiQuerySync(categorySlug, categoryTree, hiddenSlugs, known)
}