/**
 * E-fatura yardımcıları — birim benzeri doğrulama (DB/Resend yok).
 */
import assert from 'node:assert/strict'
import {
  buildInvoiceStoragePath,
  formatInvoiceSentAt,
  ORDER_INVOICE_MAX_BYTES,
  parseInvoiceUpload,
} from '../src/lib/order-invoices'
import { buildOrderInvoiceEmail } from '../src/lib/email'
import type { Order } from '../src/types'

function fakeFile(name: string, type: string, size: number): File {
  const blob = new Blob([new Uint8Array(Math.min(size, 8))], { type })
  return new File([blob], name, { type })
}

function fakeOrder(brand: 'drsenol' | 'goldylium'): Order {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    order_number: brand === 'goldylium' ? 'GL-TEST-1' : 'DS-TEST-1',
    brand,
    status: 'paid',
    customer_email: 'musteri@ornek.com',
    customer_phone: null,
    customer_name: 'Ayşe Yılmaz',
    user_id: null,
    shipping_address: {},
    billing_address: null,
    shipping_method: 'standard',
    shipping_cost: 0,
    subtotal: 100,
    tax_amount: 18,
    discount_amount: 0,
    total_amount: 100,
    payment_method: 'paytr',
    payment_status: 'captured',
    payment_ref: null,
    paytr_response: null,
    paid_at: null,
    notes: null,
    tracking_number: null,
    reminded_at: null,
    reminder_count: 0,
    stock_decremented_at: null,
    coupon_code: null,
    coupon_consumed_at: null,
    created_at: new Date().toISOString(),
    updated_at: null,
    shipped_at: null,
    delivered_at: null,
    cancelled_at: null,
  }
}

const pdf = parseInvoiceUpload(fakeFile('fatura.pdf', 'application/pdf', 1024))
assert.ok(!('error' in pdf))
assert.equal(pdf.ext, 'pdf')

const bad = parseInvoiceUpload(fakeFile('fatura.exe', 'application/octet-stream', 100))
assert.ok('error' in bad)

const hugeBlob = new Uint8Array(ORDER_INVOICE_MAX_BYTES + 1)
const huge = parseInvoiceUpload(new File([hugeBlob], 'fatura.pdf', { type: 'application/pdf' }))
assert.ok('error' in huge)

const path = buildInvoiceStoragePath('uuid', 'pdf')
assert.match(path, /^uuid\/\d+-invoice\.pdf$/)

const tsi = formatInvoiceSentAt('2026-01-15T10:30:00.000Z')
assert.ok(tsi.includes('2026'))

const dr = buildOrderInvoiceEmail({
  order: fakeOrder('drsenol'),
  attachmentFilename: 'fatura.pdf',
  attachmentBase64: 'dGVzdA==',
})
assert.ok(dr.subject.includes('Dr. Şenol'))
assert.equal(dr.fromName, 'Dr. Şenol Shop')

const gl = buildOrderInvoiceEmail({
  order: fakeOrder('goldylium'),
  attachmentFilename: 'fatura.pdf',
  attachmentBase64: 'dGVzdA==',
})
assert.ok(gl.subject.includes('Dr. Şenol Shop'))
assert.ok(!gl.subject.includes('Goldylium'))
assert.equal(gl.fromName, 'Dr. Şenol Shop')
assert.ok(gl.html.includes('hello@drsenol.shop'))

console.log('test-order-invoice: OK')