'use client'

// ═══════════════════════════════════════════════════════════════
// Ürün ızgarası — sonsuz kaydırma (API parametreleri değişmedi)
// ═══════════════════════════════════════════════════════════════

import { useCallback, useEffect, useRef, useState } from 'react'
import ProductCard from '@/components/ProductCard'
import type { ProductWithRelations } from '@/types'
import type { SortOption } from './SortDropdown'
import { useProductLabels } from '@/lib/product-labels-context'

interface ProductGridProps {
  initialProducts: ProductWithRelations[]
  initialTotal: number
  categorySlug: string | null
  categoryTreeRootSlug?: string | null
  excludeGoldyliumFromCatalog?: boolean
  inStockOnly: boolean
  sortBy: SortOption
  isMobile?: boolean
  onTotalChange?: (total: number) => void
  onUndoLastFilter?: () => void
}

const PAGE_SIZE = 12

function dedupeByProductId(list: ProductWithRelations[]): ProductWithRelations[] {
  const seen = new Set<string>()
  const out: ProductWithRelations[] = []
  for (const p of list) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    out.push(p)
  }
  return out
}

export default function ProductGrid({
  initialProducts,
  initialTotal,
  categorySlug,
  categoryTreeRootSlug = null,
  excludeGoldyliumFromCatalog = false,
  inStockOnly,
  sortBy,
  onTotalChange,
  onUndoLastFilter,
}: ProductGridProps) {
  const labels = useProductLabels()
  const [products, setProducts] = useState(initialProducts)
  const [total, setTotal] = useState(initialTotal)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(initialProducts.length < initialTotal)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const buildQuery = useCallback(
    (offset: number) =>
      `/api/products?` +
      new URLSearchParams({
        ...(categorySlug ? { category: categorySlug } : {}),
        ...(categoryTreeRootSlug ? { categoryTree: categoryTreeRootSlug } : {}),
        ...(excludeGoldyliumFromCatalog ? { excludeGoldylium: '1' } : {}),
        inStock: inStockOnly ? '1' : '0',
        sort: sortBy,
        limit: String(PAGE_SIZE),
        offset: String(offset),
      }),
    [categorySlug, categoryTreeRootSlug, excludeGoldyliumFromCatalog, inStockOnly, sortBy]
  )

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    fetch(buildQuery(0))
      .then((r) => r.json())
      .then((data: { products?: ProductWithRelations[]; total?: number }) => {
        if (cancelled) return
        const list = dedupeByProductId(data.products || [])
        const t = data.total ?? 0
        setProducts(list)
        setTotal(t)
        setHasMore(list.length < t)
        onTotalChange?.(t)
      })
      .catch((err) => {
        if (!cancelled) console.error('[ProductGrid] ürünler yüklenemedi:', err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [buildQuery, onTotalChange])

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      const res = await fetch(buildQuery(products.length))
      const data = (await res.json()) as { products?: ProductWithRelations[]; total?: number }
      const next = data.products || []
      const t = data.total ?? 0
      setProducts((prev) => {
        const merged = dedupeByProductId([...prev, ...next])
        setHasMore(merged.length < t)
        return merged
      })
      onTotalChange?.(t)
    } catch (err) {
      console.error('[ProductGrid] daha fazla yüklenemedi:', err)
    } finally {
      setLoading(false)
    }
  }, [buildQuery, products.length, loading, hasMore, onTotalChange])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) void loadMore()
      },
      { rootMargin: '300px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore, hasMore, loading])

  return (
    <div lang="tr" className="ed-section-inner pb-space-xl">
      {products.length === 0 && !loading ? (
        <div className="radius-brand-lg border border-hairline-light bg-surface-container-lowest px-space-lg py-space-xl text-center">
          <p className="font-headline-sm text-headline-sm font-light text-on-surface">{labels.emptyTitle}</p>
          <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">{labels.emptyHint}</p>
          {onUndoLastFilter ? (
            <button
              type="button"
              onClick={onUndoLastFilter}
              className="mt-space-md font-nav-caps text-nav-caps uppercase tracking-[0.12em] text-primary underline underline-offset-4 transition-colors hover:text-primary-hover"
            >
              Son filtreyi kaldır
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 2} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} aria-hidden className="h-px w-full" />

      {loading ? (
        <p className="mt-space-lg text-center font-label-spec text-label-spec uppercase tracking-widest text-on-surface-variant">
          Yükleniyor…
        </p>
      ) : null}
    </div>
  )
}