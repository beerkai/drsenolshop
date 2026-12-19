import assert from 'node:assert/strict'
import {
  buildOrderShippingCopyFields,
  formatShippingAddressForCopy,
  normalizePhoneForCopy,
} from '../src/lib/order-shipping-copy'

assert.equal(normalizePhoneForCopy('  0532  111 22 33  '), '0532 111 22 33')
assert.equal(normalizePhoneForCopy(null), '')

assert.equal(
  formatShippingAddressForCopy({
    address_line1: 'Atatürk Cad. No: 12',
    address_line2: '',
    district: 'Kadıköy',
    city: 'İstanbul',
    postal_code: '34710',
  }),
  'Atatürk Cad. No: 12, Kadıköy / İstanbul 34710',
)

assert.equal(
  formatShippingAddressForCopy({
    address_line1: 'Mahalle Sok. 5',
    district: 'Nilüfer',
    city: 'Bursa',
  }),
  'Mahalle Sok. 5, Nilüfer / Bursa',
)

const fields = buildOrderShippingCopyFields({
  customer_name: 'Ayşe Yılmaz',
  customer_email: 'ayse@example.com',
  customer_phone: '0500 000 00 00',
  shipping_address: {
    full_name: 'Ayşe Yılmaz',
    phone: ' 0532 999 88 77 ',
    address_line1: 'Sokak 1',
    district: 'Osmangazi',
    city: 'Bursa',
    postal_code: '16000',
  },
})

assert.equal(fields.name, 'Ayşe Yılmaz')
assert.equal(fields.phone, '0532 999 88 77')
assert.equal(fields.email, 'ayse@example.com')
assert.equal(fields.address, 'Sokak 1, Osmangazi / Bursa 16000')
assert.equal(fields.district, 'Osmangazi')
assert.equal(fields.city, 'Bursa')

console.log('order-shipping-copy: ok')