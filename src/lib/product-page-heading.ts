// ═══════════════════════════════════════════════════════════════
// Ürün sayfası görünen başlık — SEO / JSON-LD / DB adı değişmez
// ═══════════════════════════════════════════════════════════════

import type { ProductVariant, ProductWithRelations } from '@/types'
import { getVariantDisplayLabel } from '@/types'

export type ProductPageHeading = {
  title: string
  subtitle: string | null
  titleLang?: 'en' | 'tr'
}

/** Katalog H1 + alt satır (seçili gramajla güncellenir) */
export function getProductPageHeading(
  product: Pick<ProductWithRelations, 'slug' | 'name'>,
  selectedVariant: ProductVariant | null
): ProductPageHeading {
  const gram =
    selectedVariant != null ? getVariantDisplayLabel(selectedVariant).trim() : null
  const gramPart = gram && gram !== 'Standart' ? gram : null

  if (product.slug === 'matcha-blend') {
    const subtitle = ['Matcha ve çiçek balı karışımı', gramPart].filter(Boolean).join(' · ')
    return {
      title: 'Matcha Blend',
      subtitle,
      titleLang: 'en',
    }
  }

  return {
    title: product.name,
    subtitle: gramPart ? `· ${gramPart}` : null,
    titleLang: /[ğüşıöçĞÜŞİÖÇ]/.test(product.name) ? 'tr' : 'en',
  }
}