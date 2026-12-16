/** npx tsx scripts/test-pr2-mobile-sales-flow.ts — PR2: katalog, hızlı ekle, başlık */
import {
  formatFilteredProductFraction,
  formatInStockSummaryLine,
  turkishAccusativeSuffixAfterNumber,
} from '../src/lib/catalog-count-copy'
import { categoryHeroEyebrowForSlug } from '../src/lib/category-hero-eyebrow'
import { getProductPageHeading } from '../src/lib/product-page-heading'
import {
  inStockVariants,
  needsVariantPickerBeforeQuickAdd,
} from '../src/lib/quick-add-variants'
import type { ProductVariant, ProductWithRelations } from '../src/types'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

assert(formatInStockSummaryLine(10, 9) === "10 üründen 9'u stokta", 'stok özeti 9')
assert(turkishAccusativeSuffixAfterNumber(6) === "'sı", '6 iyelik eki')
assert(formatFilteredProductFraction(9, 10) === '9 / 10 ürün', 'kesir satırı')

assert(categoryHeroEyebrowForSlug('signature') === undefined, 'signature eyebrow yok')
assert(categoryHeroEyebrowForSlug('bal')?.includes('Saitabat') === true, 'bal eyebrow var')

const matcha = { slug: 'matcha-blend', name: 'Matcha ve Çiçek Balı Karışımı · 355 g' }
const v355 = { id: 'v1', label: '355 g', is_active: true, stock_quantity: 5 } as ProductVariant
const heading = getProductPageHeading(matcha, v355)
assert(heading.title === 'Matcha Blend', 'matcha H1')
assert(heading.subtitle?.includes('355 g') === true, 'matcha alt satır gramaj')

const twoSizes = mkProduct('cam-bali', [
  { id: 'a', weight_grams: 355, stock_quantity: 2 },
  { id: 'b', weight_grams: 850, stock_quantity: 1 },
])
assert(needsVariantPickerBeforeQuickAdd(twoSizes) === true, 'iki gramaj → panel')
const oneSize = mkProduct('ari-ekmegi', [{ id: 'a', weight_grams: 200, stock_quantity: 2 }])
assert(needsVariantPickerBeforeQuickAdd(oneSize) === false, 'tek gramaj → direkt ekle')
assert(inStockVariants(oneSize).length === 1, 'stoklu varyant listesi')

console.log('OK: pr2 mobile sales flow tests passed')

function mkProduct(
  slug: string,
  variants: Array<{ id: string; weight_grams: number; stock_quantity: number }>
): ProductWithRelations {
  return {
    id: slug,
    slug,
    name: slug,
    variants: variants.map(
      (v) =>
        ({
          id: v.id,
          product_id: slug,
          label: `${v.weight_grams} g`,
          weight_grams: v.weight_grams,
          stock_quantity: v.stock_quantity,
          price: 100,
          is_active: true,
        }) as ProductVariant
    ),
  } as ProductWithRelations
}