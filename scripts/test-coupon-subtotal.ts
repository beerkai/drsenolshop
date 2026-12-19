/**
 * Kupon tabanı: kampanyalı birim fiyat × adet (kargo hariç).
 * npm run test:coupon-subtotal
 */

import assert from 'node:assert/strict'
import { couponEligibleSubtotal } from '../src/lib/coupon-subtotal'
import type { CheckoutLine } from '../src/lib/cart-totals'

const lines: CheckoutLine[] = [
  {
    productId: 'a',
    variantId: null,
    name: 'Test',
    slug: 'test',
    image: null,
    variantLabel: null,
    unitPrice: 700,
    listUnitPrice: 1000,
    campaignLabel: 'Kampanya',
    taxRate: 1,
    quantity: 2,
  },
]

const sub = couponEligibleSubtotal(lines)
assert.equal(sub, 1400, 'subtotal kampanya fiyatı üzerinden')
assert.notEqual(sub, 2000, 'liste fiyatı kullanılmamalı')

console.log('test-coupon-subtotal: OK')