// ═══════════════════════════════════════════════════════════════
// Mağaza sorgularında marka filtresi — prod şema yokken güvenli
// NEXT_PUBLIC_BRAND_DB_FILTER=1 → brand kolonu var kabul edilir.
// ═══════════════════════════════════════════════════════════════

import { getBrand } from './get-brand'
import type { BrandId } from './types'

export function isBrandDbFilterEnabled(): boolean {
  return process.env.NEXT_PUBLIC_BRAND_DB_FILTER?.trim() === '1'
}

/** Kolon yokken Goldylium vitrininde kozmetik ağacı ile sınırlama */
export function legacyGoldyliumCatalogScope(): boolean {
  return getBrand() === 'goldylium' && !isBrandDbFilterEnabled()
}

type BrandFilterableQuery<T> = {
  eq: (column: string, value: string) => T
}

export type BrandQueryScope = 'storefront' | 'admin'

export interface ApplyBrandFilterOptions {
  scope?: BrandQueryScope
  /** Admin: yalnızca bu marka; boş = tüm markalar */
  adminBrand?: BrandId | null
}

/**
 * Storefront: aktif marka (filtre açıksa).
 * Admin: isteğe bağlı adminBrand; yoksa filtre yok.
 */
export function applyBrandFilter<Q extends BrandFilterableQuery<Q>>(
  query: Q,
  options: ApplyBrandFilterOptions = {},
): Q {
  if (!isBrandDbFilterEnabled()) {
    return query
  }

  const scope = options.scope ?? 'storefront'
  if (scope === 'admin') {
    if (options.adminBrand) {
      return query.eq('brand', options.adminBrand)
    }
    return query
  }

  return query.eq('brand', getBrand())
}