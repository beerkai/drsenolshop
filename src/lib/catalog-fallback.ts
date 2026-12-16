// ═══════════════════════════════════════════════════════════════
// Supabase yokken vitrin önizlemesi — yalnızca geliştirme / derleme
// ═══════════════════════════════════════════════════════════════

import { resolveSignatureBundleDiscountPrice } from '@/lib/signature-bundle-pricing'
import { SIGNATURE_BUNDLE_DEFINITIONS, signatureBundleImagePaths } from '@/lib/signature-bundles'
import type { ProductWithRelations } from '@/types'

const PRIMARY_BUNDLE_SLUG = 'signature-collection-7-in-1'

function fallbackProductForDefinition(
  def: (typeof SIGNATURE_BUNDLE_DEFINITIONS)[number],
): ProductWithRelations {
  const sale = resolveSignatureBundleDiscountPrice(def.listPrice, def.slug, Date.now())
  return {
    id: def.productId,
    name: def.name,
    slug: def.slug,
    description: null,
    short_description: def.headline,
    is_active: true,
    base_price: null,
    compare_price: null,
    stock_quantity: 100,
    tax_rate: 1,
    badge: null,
    limited_batch_label: null,
    low_stock_threshold: null,
    images: signatureBundleImagePaths(def.slug).length
      ? signatureBundleImagePaths(def.slug)
      : ['/design-preview/stitch-01.jpg'],
    category_id: 'b0b28c3c-b35a-47d1-854e-936524d10114',
    category: {
      id: 'b0b28c3c-b35a-47d1-854e-936524d10114',
      name: 'Arı Ürünleri > Karışımlar',
      slug: 'ari-urunleri-karisimlar',
      parent_id: 'ed835186-8be2-4d02-8ffe-ddcf7dd01c20',
    },
    variants: [
      {
        id: def.variantId,
        product_id: def.productId,
        sku: def.sku,
        label: 'Standart',
        variant_value: 'Standart',
        variant_type: 'Standart',
        price: def.listPrice,
        discount_price: sale ?? null,
        stock_quantity: 100,
        is_active: true,
        is_default: true,
        display_order: 0,
      },
    ],
  } as unknown as ProductWithRelations
}

export function getFallbackProductBySlug(slug: string): ProductWithRelations | null {
  const def = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === slug)
  if (!def) return null
  return fallbackProductForDefinition(def)
}

export function listFallbackProductSlugs(): string[] {
  return SIGNATURE_BUNDLE_DEFINITIONS.map((b) => b.slug)
}

export const FALLBACK_PRIMARY_BUNDLE_SLUG = PRIMARY_BUNDLE_SLUG