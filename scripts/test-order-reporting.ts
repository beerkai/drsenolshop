import assert from 'node:assert/strict'
import { istanbulMonthRange, parseMonthYearParams, shiftDateKey } from '../src/lib/datetime'
import {
  isValidReportingOrder,
  isTestOrder,
  parseTestOrderListFilter,
} from '../src/lib/order-reporting'
import { monthlyReportToCsv } from '../src/lib/monthly-report'

assert.equal(parseTestOrderListFilter('test'), 'test')
assert.equal(parseTestOrderListFilter(''), 'all')

assert.equal(isTestOrder({ is_test: true }), true)
assert.equal(isTestOrder({}), false)

assert.equal(isValidReportingOrder({ status: 'paid', is_test: false }), true)
assert.equal(isValidReportingOrder({ status: 'paid', is_test: true }), false)
assert.equal(isValidReportingOrder({ status: 'cancelled', is_test: false }), false)

const dec = istanbulMonthRange(2026, 12)
assert.equal(dec.startIso, '2026-12-01T00:00:00+03:00')
assert.equal(dec.endExclusiveIso, '2027-01-01T00:00:00+03:00')
assert.equal(dec.dayKeys.length, 31)
assert.equal(dec.dayKeys[0], '2026-12-01')
assert.equal(dec.dayKeys[30], '2026-12-31')

const jan = istanbulMonthRange(2026, 1)
assert.equal(jan.endExclusiveIso, '2026-02-01T00:00:00+03:00')
assert.equal(jan.dayKeys.length, 31)

const fallback = parseMonthYearParams('nope', '13')
assert.ok(fallback.year >= 2024 && fallback.month >= 1 && fallback.month <= 12)

const csv = monthlyReportToCsv({
  year: 2026,
  month: 6,
  monthLabel: 'Haziran 2026',
  brand: null,
  excludedTestOrderCount: 2,
  validOrderCount: 10,
  validRevenue: 5000,
  avgOrderValue: 500,
  cancelledCount: 1,
  cancelledAmount: 100,
  refundedCount: 0,
  refundedAmount: 0,
  daily: [{ date: shiftDateKey('2026-06-01', 0), order_count: 2, revenue: 1000 }],
  byPaymentMethod: [{ payment_method: 'paytr', order_count: 8, revenue: 4000 }],
  topProducts: [{ product_id: 'x', product_name: 'Bal', product_slug: 'bal', units: 5, revenue: 2000 }],
})
assert.ok(csv.includes('Geçerli ciro,5000.00'))
assert.ok(csv.includes('Test siparişi hariç tutulan,2'))

console.log('test-order-reporting: OK')