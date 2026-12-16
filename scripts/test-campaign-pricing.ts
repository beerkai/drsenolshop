/** npx tsx scripts/test-campaign-pricing.ts */
import { campaignUnitPrice, priceFromListAndDiscount } from '../src/lib/campaign'
import {
  KIS_ISIGI_SLUG,
  SIGNATURE_BUNDLE_DEFINITIONS,
  signatureBundleShelfPrice,
} from '../src/lib/signature-bundles'
import { getVariantPrice, type ProductVariant } from '../src/types'

const NOW = Date.parse('2026-12-15T12:00:00+03:00')
const BUNDLE_7 = 'signature-collection-7-in-1'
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

const def7 = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === BUNDLE_7)!
const sale7 = signatureBundleShelfPrice(def7.listPrice, def7.shelfDiscountPercent)
const bundleVar = {
  id: 'v1',
  product_id: def7.productId,
  price: def7.listPrice,
  discount_price: sale7,
} as ProductVariant
const bundleQ = getVariantPrice(bundleVar, NOW, BUNDLE_7)
assert(bundleQ.campaignLabel !== null, 'campaign applies to bundle too (all products)')
assert(bundleQ.current === sale7, 'set price = 30% off list, no double discount')
assert(bundleQ.discount === 30, 'set discount 30')
assert(bundleQ.isSetBundle === true, 'bundle flag')

const defKis = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === KIS_ISIGI_SLUG)!
const saleKis = signatureBundleShelfPrice(defKis.listPrice, defKis.shelfDiscountPercent)
const kisVar = {
  id: 'vk',
  product_id: defKis.productId,
  price: defKis.listPrice,
  discount_price: saleKis,
} as ProductVariant
const kisQ = getVariantPrice(kisVar, NOW, KIS_ISIGI_SLUG)
assert(kisQ.current === saleKis, 'Kış Işığı 40% shelf beats campaign 30%')
assert(kisQ.discount === 40, 'Kış Işığı shows 40%')

const normalVar = {
  id: 'v-norm',
  product_id: 'p-norm',
  price: 2100,
  discount_price: null,
} as ProductVariant
const normalQ = getVariantPrice(normalVar, NOW, NORMAL)
assert(normalQ.campaignLabel !== null, 'campaign on normal')
assert(normalQ.current === 1470, 'campaign 30% on normal')

const baseOnly = campaignUnitPrice(2000, NOW, BUNDLE_7)
assert(baseOnly.current === 1400 && baseOnly.campaignLabel !== null, 'bundle slug included at 30%')

const deeperShelf = priceFromListAndDiscount(1000, 600, NOW, NORMAL)
assert(deeperShelf.current === 600, 'deeper shelf discount kept')

const legacy6 = 'signature-collection-6-in-1'
const after = priceFromListAndDiscount(2000, 1700, Date.parse('2027-01-02T12:00:00+03:00'), legacy6)
assert(after.current === 1700 && after.isSetBundle === true, 'after campaign set keeps its own price')

console.log('OK: campaign pricing assertions passed')