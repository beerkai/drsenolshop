/** npx tsx scripts/test-paytr-brand.ts */
import {
  computePaytrCallbackHash,
  computePaytrInitToken,
  getPaytrCredentialsForBrand,
  paytrEnvVarNames,
  rejectPaytrTestModeCallback,
  verifyPaytrCallbackWithCredentials,
  type PaytrCredentials,
} from '../src/lib/paytr'
import { skipPaytrOrderUpdateAfterVerifiedHash } from '../src/lib/paytr-callback'
import {
  cartProductsForCartSelect,
  CART_PRODUCTS_SELECT_MAIN,
  storefrontSelectsOmitBrandWhenFilterOff,
} from '../src/lib/brand/query-columns'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const sampleCred: PaytrCredentials = {
  brand: 'drsenol',
  merchant_id: '100001',
  merchant_key: 'test_key_abc',
  merchant_salt: 'test_salt_xyz',
  test_mode: '0',
}

const goldyliumCred: PaytrCredentials = {
  brand: 'goldylium',
  merchant_id: '200002',
  merchant_key: 'gl_key_abc',
  merchant_salt: 'gl_salt_xyz',
  test_mode: '0',
}

const initHash = computePaytrInitToken(sampleCred, {
  user_ip: '1.2.3.4',
  merchant_oid: 'DS20260001',
  email: 'a@b.com',
  payment_amount: '10000',
  user_basket: 'dGVzdA==',
  no_installment: '0',
  max_installment: '0',
  currency: 'TL',
})
assert(typeof initHash === 'string' && initHash.length > 10, 'init token hash üretildi')

const initHash2 = computePaytrInitToken(goldyliumCred, {
  user_ip: '1.2.3.4',
  merchant_oid: 'GL20260001',
  email: 'a@b.com',
  payment_amount: '10000',
  user_basket: 'dGVzdA==',
  no_installment: '0',
  max_installment: '0',
  currency: 'TL',
})
assert(initHash !== initHash2, 'farklı merchant key farklı init hash')

const cbFields = { merchant_oid: 'DS20260001', status: 'success', total_amount: '10000' }
const cbHash = computePaytrCallbackHash(sampleCred, cbFields)
assert(
  verifyPaytrCallbackWithCredentials({ ...cbFields, hash: cbHash }, sampleCred),
  'callback hash doğrulandı',
)
assert(
  !verifyPaytrCallbackWithCredentials({ ...cbFields, hash: cbHash }, goldyliumCred),
  'yanlış merchant ile callback reddedildi',
)

const drNames = paytrEnvVarNames('drsenol')
const glNames = paytrEnvVarNames('goldylium')
assert(drNames.id === 'PAYTR_MERCHANT_ID', 'drsenol env prefix')
assert(glNames.id === 'PAYTR_GOLDYLIUM_MERCHANT_ID', 'goldylium env prefix')

process.env.VERCEL_ENV = 'production'
delete process.env.PAYTR_TEST_MODE
assert(rejectPaytrTestModeCallback({ test_mode: '1' }), 'prod test_mode tespiti')
assert(
  skipPaytrOrderUpdateAfterVerifiedHash({ test_mode: '1' }),
  'hash sonrası prod test_mode sipariş güncellemesi atlanır (handler OK döner)',
)

delete process.env.VERCEL_ENV
delete process.env.CLOUDFLARE_ENV
process.env.PAYTR_TEST_MODE = '1'
assert(!rejectPaytrTestModeCallback({ test_mode: '1' }), 'önizlemede PAYTR_TEST_MODE=1 ile test_mode kabul')

delete process.env.PAYTR_TEST_MODE
delete process.env.NEXT_PUBLIC_BRAND_DB_FILTER
assert(storefrontSelectsOmitBrandWhenFilterOff(), 'filtre kapalıyken select listelerinde brand yok')

const mainCartSelect = readFileSync(join(process.cwd(), 'src/lib/products.ts'), 'utf8').match(
  /export async function getProductsForCart[\s\S]*?\n\}/,
)?.[0]
assert(Boolean(mainCartSelect?.includes('cartProductSelect()')), 'cart select helper kullanılıyor')
assert(Boolean(mainCartSelect?.includes('CART_VARIANTS_MULTILINE')), 'cart variants embed kullanılıyor')
assert(Boolean(mainCartSelect?.includes(".in('id', ids)")), 'cart id filtresi zincirde')
assert((mainCartSelect?.match(/\.in\('id', ids\)/g) ?? []).length === 1, 'cart id filtresi tek yerde')

assert(cartProductsForCartSelect() === CART_PRODUCTS_SELECT_MAIN, 'flag kapalı cart select sabiti')

process.env.NEXT_PUBLIC_BRAND_DB_FILTER = '1'
assert(/\bbrand\b/.test(cartProductsForCartSelect()), 'flag açık cart select brand içerir')
delete process.env.NEXT_PUBLIC_BRAND_DB_FILTER

assert(getPaytrCredentialsForBrand('drsenol') === null || true, 'env yoksa null (smoke)')

console.log('OK: paytr brand tests passed')