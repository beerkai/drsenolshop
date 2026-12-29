// ═══════════════════════════════════════════════════════════════
// Katalog indirimleri — serializable tipler (istemci + sunucu)
// ═══════════════════════════════════════════════════════════════

export type CatalogDiscountScopeType = 'all' | 'category' | 'products'
export type CatalogDiscountType = 'percent' | 'fixed'

export interface CatalogDiscountRow {
  id: string
  name: string
  discount_type: CatalogDiscountType
  discount_value: number
  scope_type: CatalogDiscountScopeType
  category_id: string | null
  starts_at: string | null
  ends_at: string | null
  is_active: boolean
  priority: number
}

/** Vitrin fiyat motoru için önceden işlenmiş indeks */
export interface CatalogDiscountIndex {
  /** Tablo yüklendi ve en az bir kayıt var (aktif olmasa bile env kapalı) */
  loadedFromDb: boolean
  discounts: CatalogDiscountRow[]
  /** scope products: discountId → productId set */
  productIdsByDiscount: Record<string, string[]>
}

export interface CatalogPricingOpts {
  productId?: string | null
  categoryId?: string | null
  catalogIndex?: CatalogDiscountIndex | null
}