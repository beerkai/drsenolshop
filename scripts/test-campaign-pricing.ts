/** npx tsx scripts/test-campaign-pricing.ts */
import { campaignUnitPrice, priceFromListAndDiscount } from '../src/lib/campaign'
import { SIGNATURE_SHELF_DISCOUNT_ENDS_AT } from '../src/lib/signature-bundle-pricing'
import {
  KIS_ISIGI_SLUG,
  KIS_ISIGI_SALE_ENDS_AT,
  SIGNATURE_BUNDLE_DEFINITIONS,
  signatureBundleShelfPrice,
} from '../src/lib/signature-bundles'
import { getVariantPrice, type ProductVariant } from '../src/types'

const DURING = Date.parse('2026-12-15T12:00:00+03:00')
const AFTER_STANDARD = Date.parse('2027-01-02T12:00:00+03:00')
const KIS_MID = Date.parse('2027-01-15T12:00:00+03:00')
const AFTER_KIS = Date.parse('2027-02-02T12:00:00+03:00')
const BUNDLE_7 = 'signature-collection-7-in-1'
const NORMAL = 'superblend-3'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const stacked = priceFromListAndDiscount(2000, 1700, DURING, NORMAL)
assert(stacked.current === 1400, 'campaign 30% beats shelf 15%, no stacking')
assert(stacked.campaignLabel !== null, 'campaign label')
assert(stacked.original === 2000, 'list strikethrough')

const plain = priceFromListAndDiscount(2000, null, DURING, 'kekik-bali')
assert(plain.current === 1400, '30% off list')

const def7 = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === BUNDLE_7)!
const sale7 = signatureBundleShelfPrice(def7.listPrice, def7.shelfDiscountPercent)
const bundleVar = {
  id: 'v1',
  product_id: def7.productId,
  price: def7.listPrice,
  discount_price: sale7,
} as ProductVariant

const bundleQ = getVariantPrice(bundleVar, DURING, BUNDLE_7)
assert(bundleQ.current === sale7, '7-in-1 during window = 30% shelf')
assert(bundleQ.discount === 30, 'set discount 30')
assert(bundleQ.isSetBundle === true, 'bundle flag')

const bundleAfter = getVariantPrice(bundleVar, AFTER_STANDARD, BUNDLE_7)
assert(bundleAfter.current === def7.listPrice, '7-in-1 after 31 Ara = liste (18400)')
assert(bundleAfter.original === null || bundleAfter.current >= def7.listPrice - 0.01, 'no strikethrough list')

const defKis = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === KIS_ISIGI_SLUG)!
const saleKis = signatureBundleShelfPrice(defKis.listPrice, defKis.shelfDiscountPercent)
const kisVar = {
  id: 'vk',
  product_id: defKis.productId,
  price: defKis.listPrice,
  discount_price: saleKis,
} as ProductVariant
const kisQ = getVariantPrice(kisVar, DURING, KIS_ISIGI_SLUG)
assert(kisQ.current === saleKis, 'Kış Işığı 40% shelf beats campaign 30%')
assert(kisQ.discount === 40, 'Kış Işığı shows 40%')

const kisJan = getVariantPrice(kisVar, KIS_MID, KIS_ISIGI_SLUG)
assert(kisJan.current === saleKis, 'Kış Işığı still 40% in January')

const kisAfter = getVariantPrice(kisVar, AFTER_KIS, KIS_ISIGI_SLUG)
assert(kisAfter.current === defKis.listPrice, 'after seasonal end: no shelf discount (listing blocked elsewhere)')

const orman = SIGNATURE_BUNDLE_DEFINITIONS.find((b) => b.slug === 'orman-ikilisi')!
const ormanVar = {
  id: 'vo',
  product_id: orman.productId,
  price: orman.listPrice,
  discount_price: 4130,
} as ProductVariant
const ormanAfter = getVariantPrice(ormanVar, AFTER_STANDARD, 'orman-ikilisi')
assert(ormanAfter.current === 5900, 'Orman after 31 Ara = liste 5900 not DB 4130')

assert(Date.parse(SIGNATURE_SHELF_DISCOUNT_ENDS_AT) > DURING, 'shelf end sanity')
assert(Date.parse(KIS_ISIGI_SALE_ENDS_AT) > KIS_MID, 'kis end sanity')

const normalVar = {
  id: 'v-norm',
  product_id: 'p-norm',
  price: 2100,
  discount_price: null,
} as ProductVariant
const normalQ = getVariantPrice(normalVar, DURING, NORMAL)
assert(normalQ.campaignLabel !== null, 'campaign on normal')
assert(normalQ.current === 1470, 'campaign 30% on normal')

const baseOnly = campaignUnitPrice(2000, DURING, BUNDLE_7)
assert(baseOnly.current === 1400 && baseOnly.campaignLabel !== null, 'bundle slug included at 30%')

const deeperShelf = priceFromListAndDiscount(1000, 600, DURING, NORMAL)
assert(deeperShelf.current === 600, 'deeper shelf discount kept')

const legacy6 = 'signature-collection-6-in-1'
const afterLegacy = priceFromListAndDiscount(2000, 1700, AFTER_STANDARD, legacy6)
assert(afterLegacy.current === 1700 && afterLegacy.isSetBundle === true, 'legacy 6-in-1 still uses DB shelf')

console.log('OK: campaign pricing assertions passed')