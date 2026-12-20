/**
 * Kupon kodu normalize — TR i/İ/ı/I ve büyük/küçük harf.
 * npx tsx scripts/test-coupon-code-normalize.ts
 */

import assert from 'node:assert/strict'
import { normalizeCouponCode } from '../src/lib/coupon-code'

const CANON = 'ILKYAZ10'
const BUSRA = 'BUSRA10'

const ilkyazVariants = [
  'ilkyaz10',
  'ILKYAZ10',
  'İLKYAZ10',
  'İlkyaz10',
  'ılkyaz10',
  'Ilkyaz10',
  'iLKyAz10',
  '  ilkyaz10  ',
]

for (const raw of ilkyazVariants) {
  assert.equal(normalizeCouponCode(raw), CANON, `ILKYAZ10 variant: ${JSON.stringify(raw)}`)
}

const busraVariants = ['busra10', 'BUSRA10', 'bUsRa10', 'BuSrA10', '  busra10']
for (const raw of busraVariants) {
  assert.equal(normalizeCouponCode(raw), BUSRA, `BUSRA10 variant: ${JSON.stringify(raw)}`)
}

// TR dotted I alone does not block ASCII match after normalize
assert.equal(normalizeCouponCode('İ'), 'I')
assert.equal(normalizeCouponCode('ı'), 'I')

console.log('test-coupon-code-normalize: OK', { variants: ilkyazVariants.length + busraVariants.length })