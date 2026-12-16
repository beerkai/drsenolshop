// ═══════════════════════════════════════════════════════════════
// Ürün kartı / buton / etiket metinleri — bağımsız, "server-only"
// importu olmayan bir dosyada tutulur. ProductLabelsProvider gibi
// Client Component'ler defaultProductLabels'ı doğrudan buradan alır;
// home-content.ts (getLocale/next-headers zincirini taşır) client
// bundle'a sızmasın diye home-content.ts'e bağımlı değildir.
// ═══════════════════════════════════════════════════════════════

import { ANALYSIS_ARCHIVE_LINK } from '@/lib/published-analysis-reports'

/** Çiçek / kestane / çam — ürün sayfasında yalnızca analizler sayfasına kısa bağlantı */
export const PRODUCT_ANALYSIS_LINK_SLUGS = new Set(['cicek-bali', 'kestane-bali', 'cam-bali'])

export interface ProductLabels {
  /** Ürün detay birincil buton */
  addToCart: string
  addToCartShort: string
  addedToCart: string
  /** Kart ve detayda stok dışı rozeti */
  outOfStock: string
  /** Fiyat yalnızca varyanttan geliyorsa kartta gösterilen metin */
  variantPricePlaceholder: string
  /** Varyant seçim başlığı ve sağdaki not */
  variantHeading: string
  variantNote: string
  /** Varyant düğmesi durumları */
  variantSelected: string
  variantAvailable: string
  /** Mobil detay akordeonları */
  accordionStorageTitle: string
  accordionStorageBody: string
  accordionShippingTitle: string
  analysisListLink: string
  /** Koleksiyon sayfası boş durum */
  emptyTitle: string
  emptyHint: string
}

export const defaultProductLabels: ProductLabels = {
  addToCart: 'Sepete Ekle',
  addToCartShort: 'Sepete ekle',
  addedToCart: 'Sepete Eklendi ✓',
  outOfStock: 'Tükendi',
  variantPricePlaceholder: 'Seçeneğe göre',
  variantHeading: 'Gramaj / Boyut',
  variantNote: '',
  variantSelected: 'Seçili',
  variantAvailable: 'Mevcut',
  accordionStorageTitle: 'İçerik ve saklama',
  accordionStorageBody:
    'Ham bal; oda sıcaklığında, doğrudan güneş ışığından uzak ve kuru bir yerde, sıkı kapaklı cam kapta saklanmalıdır. Buzdolabına koymayın. Kristalleşme doğaldır.',
  accordionShippingTitle: 'Kargo ve iade',
  analysisListLink: ANALYSIS_ARCHIVE_LINK,
  emptyTitle: 'Bu filtrelerle ürün bulunamadı.',
  emptyHint: 'Filtreleri temizleyip tekrar deneyin.',
}
