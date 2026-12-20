import assert from 'node:assert/strict'
import { __ledgerReportTest } from '../src/lib/ledger-report'

const {
  summarizeRows,
  buildPaymentBreakdown,
  buildGuideCompare,
  shouldPollLedgerReport,
  parseLedgerReportParams,
  formatEcommerceItemsList,
} = __ledgerReportTest

function row(partial: Record<string, unknown>) {
  return {
    id: '1',
    entry_date: '2026-03-01',
    entry_time: '10:00',
    plate: '34ABC123',
    employee_name: 'Ali',
    employee_id: null,
    payment_method: 'cash' as const,
    sale_amount: 1000,
    has_guide: true,
    guide_commission: 200,
    customer_paid: true,
    guide_paid: false,
    notes: null,
    created_at: '2026-03-01T07:00:00Z',
    updated_at: null,
    ...partial,
  }
}

const rows = [
  row({ payment_method: 'cash', sale_amount: 1000, has_guide: true, guide_commission: 200 }),
  row({ id: '2', payment_method: 'card', sale_amount: 500, has_guide: false, guide_commission: null }),
  row({ id: '3', payment_method: 'cash', sale_amount: 300, customer_paid: false, has_guide: false }),
]

const sum = summarizeRows(rows)
assert.equal(sum.entryCount, 3)
assert.equal(sum.totalSale, 1800)
assert.equal(sum.cashSale, 1300)
assert.equal(sum.cardSale, 500)
assert.equal(sum.guideCommissionTotal, 200)
assert.equal(sum.netToUs, 1600)
assert.equal(sum.receivable, 300)
assert.equal(sum.payable, 200)
assert.equal(sum.guidedCount, 1)
assert.equal(sum.unguidedCount, 2)

const pay = buildPaymentBreakdown(rows)
assert.equal(pay.length, 2)
assert.equal(pay[0].method, 'cash')
assert.equal(pay[0].totalSale, 1300)

const guide = buildGuideCompare(rows)
assert.equal(guide[0].totalSale, 1000)
assert.equal(guide[1].count, 2)

const sp = new URLSearchParams('mode=today&date=2026-01-15')
const parsed = parseLedgerReportParams(sp)
assert.ok(!('error' in parsed))
if (!('error' in parsed)) {
  assert.equal(parsed.mode, 'today')
  assert.equal(parsed.from, '2026-01-15')
}

assert.equal(shouldPollLedgerReport({ mode: 'live', from: '2026-01-01', to: '2026-01-01' }), false)

assert.equal(
  formatEcommerceItemsList([
    { product_name: 'Kestane Balı', quantity: 2 },
    { product_name: 'Süzme Çiçek Balı', quantity: 1 },
  ]),
  'Kestane Balı ×2 · Süzme Çiçek Balı ×1',
)

const unknownPlateRows = [row({ plate: 'BİLİNMEYEN', sale_amount: 500 })]
const plateBreak = __ledgerReportTest.summarizeRows(unknownPlateRows)
assert.equal(plateBreak.totalSale, 500)
assert.equal(plateBreak.entryCount, 1)

console.log('Defter raporu · özet ve parametre testleri geçti.')