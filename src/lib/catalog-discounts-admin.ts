// ═══════════════════════════════════════════════════════════════
// Katalog indirimleri — admin yardımcıları
// ═══════════════════════════════════════════════════════════════

import type { SupabaseClient } from '@supabase/supabase-js'
import type { CatalogDiscountRow } from '@/lib/catalog-discounts-types'

export async function countProductsForDiscount(
  supabase: SupabaseClient,
  row: Pick<CatalogDiscountRow, 'scope_type' | 'category_id' | 'id'>,
  productIds: string[] | undefined,
): Promise<number> {
  if (row.scope_type === 'all') {
    const { count } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
    return count ?? 0
  }
  if (row.scope_type === 'category' && row.category_id) {
    const { count } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('category_id', row.category_id)
    return count ?? 0
  }
  if (row.scope_type === 'products') {
    if (productIds) return productIds.length
    const { count } = await supabase
      .from('catalog_discount_products')
      .select('product_id', { count: 'exact', head: true })
      .eq('discount_id', row.id)
    return count ?? 0
  }
  return 0
}

export type CatalogDiscountStatus = 'active' | 'scheduled' | 'ended' | 'inactive'

export function catalogDiscountStatus(row: CatalogDiscountRow, now = Date.now()): CatalogDiscountStatus {
  if (!row.is_active) return 'inactive'
  if (row.starts_at) {
    const s = Date.parse(row.starts_at)
    if (Number.isFinite(s) && now < s) return 'scheduled'
  }
  if (row.ends_at) {
    const e = Date.parse(row.ends_at)
    if (Number.isFinite(e) && now > e) return 'ended'
  }
  return 'active'
}