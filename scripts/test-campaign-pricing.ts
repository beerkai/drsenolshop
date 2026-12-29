/** npx tsx scripts/test-campaign-pricing.ts */
import { campaignUnitPrice, priceFromListAndDiscount } from '../src/lib/campaign'
import type { CatalogDiscountIndex } from '../src/lib/catalog-discounts-types'
import { getVariantPrice, type ProductVariant } from '../src/types'

const DEFAULT_START = '2026-12-05T00:00:00+03:00'
const DEFAULT_END = '2026-12-31T23:59:59+03:00'

function dbCatalogIndex(): CatalogDiscountIndex {
  return {
    loadedFromDb: true,
    discounts: [
      {
        id: 'a0000000-0000-4000-8000-000000000001',
        name: 'Yılbaşı indirimi',
        discount_type: 'percent',
        discount_value: 30,
        scope_type: 'all',
        category_id: null,
        starts_at: DEFAULT_START,
        ends_at: DEFAULT_END,
        is_active: true,
        priority: 0,
      },
    ],
    productIdsByDiscount: {},
  }
}

const pricingDb = { catalogIndex: dbCatalogIndex(), productId: 'p1', categoryId: null }

const NOW = Date.parse('2026-12-15T12:00:00+03:00')
const BUNDLE = 'signature-collection-6-in-1'
const NORMAL = 'superblend-3'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const stacked = priceFromListAndDiscount(2000, 1700, NOW, NORMAL)
assert(stacked.current === 1400, 'campaign 30% beats shelf 15%, no stacking')
assert(stacked.campaignLabel !== null, 'campaign label')
assert(stacked.original === 2000, 'list strikethrough')

const plain = priceFromListAndDiscount(2000, null, NOW, 'kekik-bali')
assert(plain.current === 1400, '30% off list')

const bundleVar = {
  id: 'v1',
  product_id: 'p1',
  price: 14100,
  discount_price: 9870,
} as ProductVariant
const bundleQ = getVariantPrice(bundleVar, NOW, BUNDLE)
assert(bundleQ.campaignLabel !== null, 'campaign applies to bundle too (all products)')
assert(bundleQ.current === 9870, 'set price = 30% off list')
assert(bundleQ.discount === 30, 'set discount 30')
assert(bundleQ.isSetBundle === true, 'bundle flag')

const normalVar = {
  id: 'v-norm',
  product_id: 'p-norm',
  price: 2100,
  discount_price: null,
} as ProductVariant
const normalQ = getVariantPrice(normalVar, NOW, NORMAL)
assert(normalQ.campaignLabel !== null, 'campaign on normal')
assert(normalQ.current === 1470, 'campaign 30% on normal')

const baseOnly = campaignUnitPrice(2000, NOW, BUNDLE)
assert(baseOnly.current === 1400 && baseOnly.campaignLabel !== null, 'bundle slug included at 30%')

const deeperShelf = priceFromListAndDiscount(1000, 600, NOW, NORMAL)
assert(deeperShelf.current === 600, 'deeper shelf discount kept')

const after = priceFromListAndDiscount(2000, 1700, Date.parse('2027-01-02T12:00:00+03:00'), BUNDLE)
assert(after.current === 1700 && after.isSetBundle === true, 'after campaign set keeps its own price')

const klasikIntro = priceFromListAndDiscount(2700, null, NOW, 'klasik-tanisma-paketi')
assert(
  klasikIntro.current === 1890 && klasikIntro.original === 2700 && klasikIntro.discount === 30 && klasikIntro.campaignLabel !== null,
  'klasik tanışma 30%',
)
const dagIntro = priceFromListAndDiscount(4400, null, NOW, 'dag-ve-orman-tanisma-paketi')
assert(dagIntro.current === 3080 && dagIntro.original === 4400 && dagIntro.discount === 30, 'dağ tanışma 30%')
const introStacked = priceFromListAndDiscount(2700, 1500, NOW, 'klasik-tanisma-paketi')
assert(introStacked.current === 1500, 'tanışma paketinde ikinci indirim binmez')
const klasikIntroAfter = priceFromListAndDiscount(
  2700,
  null,
  Date.parse('2027-01-01T00:00:00+03:00'),
  'klasik-tanisma-paketi',
)
assert(klasikIntroAfter.current === 2700 && klasikIntroAfter.campaignLabel === null, 'klasik tanışma kampanya bitince liste')

const viaDb = priceFromListAndDiscount(2000, 1700, NOW, NORMAL, pricingDb)
assert(viaDb.current === 1400, 'DB catalog 30% replaces env (no double apply)')
assert(viaDb.catalogDiscountId != null, 'catalog id on quote when DB applies')

const dbOnlyInactive = {
  catalogIndex: {
    loadedFromDb: true,
    discounts: [
      {
        ...dbCatalogIndex().discounts[0]!,
        is_active: false,
      },
    ],
    productIdsByDiscount: {},
  } satisfies CatalogDiscountIndex,
  productId: 'p1',
  categoryId: null,
}
const envOffWhenDbRows = priceFromListAndDiscount(2000, null, NOW, NORMAL, dbOnlyInactive)
assert(
  envOffWhenDbRows.current === 2000 && envOffWhenDbRows.campaignLabel === null,
  'env campaign off when catalog_discounts has rows but none active',
)

console.log('OK: campaign pricing assertions passed')