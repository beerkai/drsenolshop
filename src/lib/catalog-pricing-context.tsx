'use client'

import { createContext, useContext, useMemo } from 'react'
import type { CatalogDiscountIndex, CatalogPricingOpts } from '@/lib/catalog-discounts-types'

const CatalogPricingContext = createContext<CatalogDiscountIndex | null>(null)

export function CatalogPricingProvider({
  index,
  children,
}: {
  index: CatalogDiscountIndex | null
  children: React.ReactNode
}) {
  return <CatalogPricingContext.Provider value={index}>{children}</CatalogPricingContext.Provider>
}

export function useCatalogDiscountIndex(): CatalogDiscountIndex | null {
  return useContext(CatalogPricingContext)
}

export function useCatalogPricingOpts(extra?: CatalogPricingOpts | null): CatalogPricingOpts {
  const catalogIndex = useCatalogDiscountIndex()
  return useMemo(
    () => ({
      productId: extra?.productId ?? null,
      categoryId: extra?.categoryId ?? null,
      catalogIndex: extra?.catalogIndex ?? catalogIndex,
    }),
    [catalogIndex, extra?.productId, extra?.categoryId, extra?.catalogIndex],
  )
}