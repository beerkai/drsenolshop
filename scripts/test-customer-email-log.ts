/**
 * customer_email_logs yardımcıları — birim testleri (DB yok).
 */
import assert from 'node:assert/strict'
import {
  attachmentNamesFromLogRow,
  isMissingCustomerEmailLogTableError,
  normalizeRecipientEmail,
  templateKeyToTurkishLabel,
} from '../src/lib/customer-email-log'

assert.equal(normalizeRecipientEmail('  Ayse@Example.COM  '), 'ayse@example.com')
assert.equal(normalizeRecipientEmail(''), '')

assert.equal(templateKeyToTurkishLabel('order_confirmed'), 'Sipariş onayı')
assert.equal(templateKeyToTurkishLabel('status_shipped'), 'Kargoya verildi')
assert.equal(templateKeyToTurkishLabel('admin_test:order_confirmed'), 'Admin test')

assert.equal(
  isMissingCustomerEmailLogTableError('relation "public.customer_email_logs" does not exist'),
  true,
)
assert.equal(isMissingCustomerEmailLogTableError('permission denied'), false)

assert.deepEqual(attachmentNamesFromLogRow({ attachment_names: ['a.pdf', ''] }), ['a.pdf'])
assert.deepEqual(attachmentNamesFromLogRow({}), [])

console.log('test-customer-email-log: OK')