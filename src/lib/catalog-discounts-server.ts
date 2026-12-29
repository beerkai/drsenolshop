// ═══════════════════════════════════════════════════════════════
// Katalog indirimleri — Supabase yükleme (sunucu)
// ═══════════════════════════════════════════════════════════════

import { unstable_cache } from 'next/cache'
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import type { CatalogDiscountIndex, CatalogDiscountRow } from '@/lib/catalog-discounts-types'

function num(v: unknown): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function mapRow(row: Record<string, unknown>): CatalogDiscountRow {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    discount_type: row.discount_type === 'fixed' ? 'fixed' : 'percent',
    discount_value: num(row.discount_value),
    scope_type:
      row.scope_type === 'category'
        ? 'category'
        : row.scope_type === 'products'
          ? 'products'
          : 'all',
    category_id: row.category_id ? String(row.category_id) : null,
    starts_at: row.starts_at ? String(row.starts_at) : null,
    ends_at: row.ends_at ? String(row.ends_at) : null,
    is_active: row.is_active !== false,
    priority: Math.round(num(row.priority)),
  }
}

export async function loadCatalogDiscountIndex(): Promise<CatalogDiscountIndex | null> {
  if (!isSupabaseConfigured()) return null
  try {
    const supabase = getSupabaseAdmin()
    const { data: discounts, error } = await supabase
      .from('catalog_discounts')
      .select(
        'id, name, discount_type, discount_value, scope_type, category_id, starts_at, ends_at, is_active, priority',
      )
      .order('priority', { ascending: false })

    if (error) {
      const msg = error.message ?? ''
      if (msg.includes('does not exist') || error.code === '42P01') return null
      console.error('[loadCatalogDiscountIndex] hata:', msg)
      return null
    }

    const rows = (discounts ?? []).map((r) => mapRow(r as Record<string, unknown>))
    const productIdsByDiscount: Record<string, string[]> = {}

    const productScoped = rows.filter((r) => r.scope_type === 'products')
    if (productScoped.length > 0) {
      const ids = productScoped.map((r) => r.id)
      const { data: links, error: linkErr } = await supabase
        .from('catalog_discount_products')
        .select('discount_id, product_id')
        .in('discount_id', ids)

      if (linkErr) {
        if (!linkErr.message?.includes('does not exist') && linkErr.code !== '42P01') {
          console.error('[loadCatalogDiscountIndex] junction hata:', linkErr.message)
        }
      } else {
        for (const link of links ?? []) {
          const did = String((link as { discount_id: string }).discount_id)
          const pid = String((link as { product_id: string }).product_id)
          if (!productIdsByDiscount[did]) productIdsByDiscount[did] = []
          productIdsByDiscount[did].push(pid)
        }
      }
    }

    return {
      loadedFromDb: true,
      discounts: rows,
      productIdsByDiscount,
    }
  } catch (err) {
    console.error('[loadCatalogDiscountIndex] beklenmeyen:', err)
    return null
  }
}

async function loadCachedInner(): Promise<CatalogDiscountIndex | null> {
  return loadCatalogDiscountIndex()
}

export const getCatalogDiscountIndexCached = unstable_cache(
  loadCachedInner,
  ['catalog-discount-index-v1'],
  { revalidate: 60, tags: ['catalog-discounts'] },
)

export async function getCatalogDiscountIndexForPricing(): Promise<CatalogDiscountIndex | null> {
  return getCatalogDiscountIndexCached()
}