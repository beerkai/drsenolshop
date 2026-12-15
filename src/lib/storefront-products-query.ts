// ═══════════════════════════════════════════════════════════════
// GET /api/products — marka bazlı getProducts seçenekleri
// ═══════════════════════════════════════════════════════════════

import { GOLDYLIUM_CATALOG_ROOT_SLUG } from '@/lib/catalog-scope'

export type StorefrontProductsQueryInput = {
  goldylium: boolean
  categorySlug?: string
  categoryTree?: string
  search?: string
}

export type StorefrontProductsQueryScope = {
  categorySubtreeRootSlug: string | undefined
  excludeCategorySubtreeRootSlug: string | undefined
}

/**
 * Goldylium: liste ve arama yalnızca kozmetik alt ağacında (kategori seçili değilken kök slug).
 * drsenol: kozmetik hariç (mevcut davranış).
 */
export function resolveStorefrontProductsQueryScope(
  input: StorefrontProductsQueryInput,
): StorefrontProductsQueryScope {
  const { goldylium, categorySlug, categoryTree, search } = input
  const root = GOLDYLIUM_CATALOG_ROOT_SLUG

  if (goldylium) {
    const scopeSubtree =
      categoryTree ?? (!categorySlug ? root : undefined)
    return {
      categorySubtreeRootSlug: scopeSubtree,
      excludeCategorySubtreeRootSlug: undefined,
    }
  }

  void search
  return {
    categorySubtreeRootSlug: categoryTree,
    excludeCategorySubtreeRootSlug: root,
  }
}