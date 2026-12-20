// ═══════════════════════════════════════════════════════════════
// /links — Instagram vitrin ayarları (site_settings.links_page)
// ═══════════════════════════════════════════════════════════════

export interface LinksFeaturedItemConfig {
  /** Admin kaydında dolu; varsayılanlarda yalnızca slug yeter */
  productId?: string
  slug: string
  /** Kart altı kısa tat / içerik satırı */
  subtitle: string
}

export interface LinksPageConfig {
  sectionTitle: string
  /** Listede gösterilecek üst sınır (sıra korunur) */
  maxItems: number
  /** true ise stokta olmayan ürünler vitrinde gizlenir */
  hideOutOfStock: boolean
  items: LinksFeaturedItemConfig[]
}