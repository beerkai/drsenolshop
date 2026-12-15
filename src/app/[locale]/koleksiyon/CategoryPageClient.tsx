'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import CategoryFilters, { type FilterState } from '@/components/category/CategoryFilters'
import CatalogFilterSortBar from '@/components/category/CatalogFilterSortBar'
import CatalogFilterPanel from '@/components/category/CatalogFilterPanel'
import ProductGrid from '@/components/category/ProductGrid'
import type { SortOption } from '@/components/category/SortDropdown'
import type { ProductWithRelations, Category } from '@/types'
import { parseGridSort, type GridSortOption } from '@/lib/catalog-sort'
import { formatFilteredProductFraction, formatInStockSummaryLine } from '@/lib/catalog-count-copy'
import {
  GOLDYLIUM_CATALOG_ROOT_SLUG,
  GOLDYLIUM_LANDING_PATH,
  HONEY_CATALOG_PATH,
  honeyFilterCategories,
  perfumeFilterCategories,
} from '@/lib/catalog-scope'

interface CategoryPageClientProps {
  initialProducts: ProductWithRelations[]
  initialTotal: number
  categories: Array<Category & { product_count?: number; children?: Array<Category & { product_count?: number }> }>
  activeCategorySlug: string | null
  totalAllProducts: number
  /** Mevcut kategori / kapsamda stoktan bağımsız toplam ürün */
  scopeTotalUnfiltered?: number
  initialInStockOnly: boolean
  initialSort: GridSortOption
  excludeGoldyliumFromCatalog?: boolean
  categoryTreeRootSlug?: string | null
  catalogScope?: 'honey' | 'perfume'
  showStockFilterCountLine?: boolean
}

type FilterSnapshot = { inStockOnly: boolean; sortBy: SortOption }

export default function CategoryPageClient({
  initialProducts,
  initialTotal,
  categories,
  activeCategorySlug,
  totalAllProducts,
  scopeTotalUnfiltered,
  initialInStockOnly,
  initialSort,
  excludeGoldyliumFromCatalog = false,
  categoryTreeRootSlug = null,
  catalogScope,
  showStockFilterCountLine = false,
}: CategoryPageClientProps) {
  const router = useRouter()
  const pathname = usePathname()

  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const check = () => setIsMobile(mq.matches)
    check()
    mq.addEventListener('change', check)
    return () => mq.removeEventListener('change', check)
  }, [])

  const [filters, setFilters] = useState<FilterState>(() => ({
    inStockOnly: initialInStockOnly,
  }))
  const [sortBy, setSortBy] = useState<SortOption>(() => initialSort)
  const [undoSnapshot, setUndoSnapshot] = useState<FilterSnapshot | null>(null)

  useEffect(() => {
    setFilters({ inStockOnly: initialInStockOnly })
    setSortBy(initialSort)
    setUndoSnapshot(null)
  }, [initialInStockOnly, initialSort])

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const stock = sp.get('stock')
    const sortRaw = sp.get('sort')
    if (stock === 'all') setFilters({ inStockOnly: false })
    if (stock === 'in-stock') setFilters({ inStockOnly: true })
    if (sortRaw) setSortBy(parseGridSort(sortRaw))
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    if (!filters.inStockOnly) {
      params.set('stock', 'all')
    } else {
      params.set('stock', 'in-stock')
    }
    if (sortBy !== 'newest') params.set('sort', sortBy)
    const queryString = params.toString()
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname
    router.replace(newUrl, { scroll: false })
  }, [filters, sortBy, pathname, router])

  const [resultCount, setResultCount] = useState(initialTotal)

  useEffect(() => {
    setResultCount(initialTotal)
  }, [initialTotal])

  const handleTotalChange = useCallback((n: number) => {
    setResultCount(n)
  }, [])

  const pushUndoSnapshot = useCallback(() => {
    setUndoSnapshot({ inStockOnly: filters.inStockOnly, sortBy })
  }, [filters.inStockOnly, sortBy])

  const handleFiltersChange = useCallback(
    (next: FilterState) => {
      if (next.inStockOnly !== filters.inStockOnly) pushUndoSnapshot()
      setFilters(next)
    },
    [filters.inStockOnly, pushUndoSnapshot]
  )

  const handleSortChange = useCallback(
    (next: SortOption) => {
      if (next !== sortBy) pushUndoSnapshot()
      setSortBy(next)
    },
    [pushUndoSnapshot, sortBy]
  )

  const handleUndoLastFilter = useCallback(() => {
    if (!undoSnapshot) return
    setFilters({ inStockOnly: undoSnapshot.inStockOnly })
    setSortBy(undoSnapshot.sortBy)
    setUndoSnapshot(null)
  }, [undoSnapshot])

  const scope = catalogScope ?? (excludeGoldyliumFromCatalog ? 'honey' : undefined)
  const filterCategories =
    scope === 'perfume'
      ? perfumeFilterCategories(categories)
      : scope === 'honey'
        ? honeyFilterCategories(categories)
        : categories.filter((c) => !c.parent_id)

  const allHref = scope === 'perfume' ? GOLDYLIUM_LANDING_PATH : HONEY_CATALOG_PATH
  const allSelected =
    scope === 'perfume' &&
    (activeCategorySlug === null || activeCategorySlug === GOLDYLIUM_CATALOG_ROOT_SLUG)

  const scopeTotal = scopeTotalUnfiltered ?? totalAllProducts
  const stockFilterActive = filters.inStockOnly
  const visibilityCopy: string | null =
    resultCount >= scopeTotal
      ? null
      : stockFilterActive
        ? formatInStockSummaryLine(scopeTotal, resultCount)
        : formatFilteredProductFraction(resultCount, scopeTotal)
  const showVisibilityLine =
    (showStockFilterCountLine || activeCategorySlug !== null) &&
    resultCount < scopeTotal &&
    visibilityCopy !== null

  return (
    <div className="w-full bg-surface">
      <div className="border-b border-hairline-light">
        <div className="ed-section-inner flex flex-col gap-2 py-2 min-[40rem]:gap-space-sm min-[40rem]:py-space-sm">
          <div className="flex flex-col gap-space-sm min-[90rem]:flex-row min-[90rem]:flex-nowrap min-[90rem]:items-center min-[90rem]:gap-space-md">
            <div className="min-w-0 flex min-w-0 flex-1 flex-col gap-space-xs">
              <CategoryFilters
                categories={filterCategories}
                activeCategorySlug={activeCategorySlug}
                totalProducts={totalAllProducts}
                filters={filters}
                onFiltersChange={handleFiltersChange}
                resultCount={resultCount}
                allHref={allHref}
                allSelected={allSelected}
              />
              {showVisibilityLine && visibilityCopy ? (
                <p className="font-editorial-caption text-editorial-caption text-on-surface-variant">
                  {visibilityCopy}
                  {stockFilterActive ? (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={() => handleFiltersChange({ inStockOnly: false })}
                        className="text-primary underline underline-offset-2 hover:text-primary-hover"
                      >
                        Tümünü göster
                      </button>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>

            <CatalogFilterSortBar
              className="w-full shrink-0 min-[90rem]:w-auto min-[90rem]:max-w-[28rem]"
              filters={filters}
              onFiltersChange={handleFiltersChange}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              filterPanel={
                <CatalogFilterPanel
                  categories={filterCategories}
                  activeCategorySlug={activeCategorySlug}
                  totalProducts={totalAllProducts}
                  allHref={allHref}
                  allSelected={allSelected}
                />
              }
            />
          </div>
        </div>
      </div>

      <div className="brand-ui pt-3 min-[40rem]:pt-space-lg">
        <ProductGrid
          key={pathname}
          initialProducts={initialProducts}
          initialTotal={initialTotal}
          categorySlug={categoryTreeRootSlug ? null : activeCategorySlug}
          categoryTreeRootSlug={categoryTreeRootSlug}
          excludeGoldyliumFromCatalog={excludeGoldyliumFromCatalog}
          inStockOnly={filters.inStockOnly}
          sortBy={sortBy}
          isMobile={isMobile}
          onTotalChange={handleTotalChange}
          onUndoLastFilter={undoSnapshot ? handleUndoLastFilter : undefined}
        />
      </div>
    </div>
  )
}