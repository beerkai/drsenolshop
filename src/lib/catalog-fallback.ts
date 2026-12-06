// ═══════════════════════════════════════════════════════════════
// Supabase yokken vitrin önizlemesi — yalnızca geliştirme / derleme
// ═══════════════════════════════════════════════════════════════

import type { ProductWithRelations } from '@/types'

const BUNDLE_SLUG = 'signature-collection-6-in-1'

/** seed.sql ile uyumlu 6'lı set (kampanya hariç fiyat testi) */
export function getFallbackProductBySlug(slug: string): ProductWithRelations | null {
  if (slug !== BUNDLE_SLUG) return null
  return {
    id: '01aa86f6-65ac-487e-a77a-dbf5d6f25d78',
    name: 'Signature Collection | Avantaj Paketi - 6 Kavanoz 1 Arada',
    slug: BUNDLE_SLUG,
    description: null,
    short_description: 'Altı farklı ürünü tek pakette sunan set.',
    is_active: true,
    base_price: null,
    compare_price: null,
    stock_quantity: 100,
    tax_rate: 1,
    badge: null,
    limited_batch_label: null,
    low_stock_threshold: null,
    images: ['/design-preview/stitch-01.jpg'],
    category_id: 'b0b28c3c-b35a-47d1-854e-936524d10114',
    category: {
      id: 'b0b28c3c-b35a-47d1-854e-936524d10114',
      name: 'Arı Ürünleri > Karışımlar',
      slug: 'ari-urunleri-karisimlar',
      parent_id: 'ed835186-8be2-4d02-8ffe-ddcf7dd01c20',
    },
    variants: [
      {
        id: '74ed73bf-c2d7-467a-ac9c-699e0f85654d',
        product_id: '01aa86f6-65ac-487e-a77a-dbf5d6f25d78',
        sku: 'MIXPACK001',
        label: 'Standart',
        variant_value: 'Standart',
        variant_type: 'Standart',
        price: 14100,
        discount_price: 9870,
        stock_quantity: 100,
        is_active: true,
        is_default: true,
        display_order: 0,
      },
    ],
  } as unknown as ProductWithRelations
}

export function listFallbackProductSlugs(): string[] {
  return [BUNDLE_SLUG]
}