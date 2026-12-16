/** npx tsx scripts/test-campaign-pricing.ts */
import { campaignUnitPrice, priceFromListAndDiscount } from '../src/lib/campaign'
import { getVariantPrice, type ProductVariant } from '../src/types'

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

console.log('OK: campaign pricing assertions passed')