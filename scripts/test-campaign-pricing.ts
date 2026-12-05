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
assert(stacked.current === 1700, 'no double discount')
assert(stacked.campaignLabel !== null, 'campaign label')
assert(stacked.original === 2000, 'list strikethrough')

const plain = priceFromListAndDiscount(2000, null, NOW, 'kekik-bali')
assert(plain.current === 1700, '15% off list')

const bundleVar = {
  id: 'v1',
  product_id: 'p1',
  price: 14100,
  discount_price: 9870,
} as ProductVariant
const bundleQ = getVariantPrice(bundleVar, NOW, BUNDLE)
assert(bundleQ.campaignLabel === null, 'no campaign on bundle')
assert(bundleQ.current === 9870, 'set price')
assert(bundleQ.isSetBundle === true, 'bundle flag')

const normalVar = {
  id: 'v-norm',
  product_id: 'p-norm',
  price: 2100,
  discount_price: null,
} as ProductVariant
const normalQ = getVariantPrice(normalVar, NOW, NORMAL)
assert(normalQ.campaignLabel !== null, 'campaign on normal')
assert(normalQ.current < 2100, 'campaign reduces')

const baseOnly = campaignUnitPrice(2000, NOW, BUNDLE)
assert(baseOnly.current === 2000 && baseOnly.campaignLabel === null, 'exclude slug')

console.log('OK: campaign pricing assertions passed')