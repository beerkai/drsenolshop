import assert from 'node:assert/strict'
import { shiftDateKey } from '../src/lib/datetime'
import {
  aggregateHourlyVisitors,
  aggregateLast7DayCarts,
  aggregateLast7DayVisitors,
  countCartSessions,
  countTodayOrders,
  emptyWidgetStats,
  istanbulHourFromIso,
} from '../src/lib/widget-stats'
import { conversionFromCounts } from '../src/lib/cart-summary-widget'

const empty = emptyWidgetStats(new Date('2026-12-19T11:25:00.000Z'))
assert.equal(empty.hours.length, 24)
assert.equal(empty.days.length, 7)
assert.deepEqual(empty.hours, Array(24).fill(0))
assert.deepEqual(empty.days, Array(7).fill(0))
assert.equal(empty.today.orders, 0)
assert.equal(empty.at, '2026-12-19T11:25:00.000Z')

const hours = aggregateHourlyVisitors([
  { visit_date: '2026-12-19', hours_mask: (1 << 9) | (1 << 10), cart_added: false },
  { visit_date: '2026-12-19', hours_mask: 1 << 9, cart_added: true },
])
assert.equal(hours[9], 2)
assert.equal(hours[10], 1)
assert.equal(hours[0], 0)

const today = '2026-12-19'
const days = aggregateLast7DayVisitors(
  [
    { visit_date: shiftDateKey(today, -2) },
    { visit_date: shiftDateKey(today, -2) },
    { visit_date: today },
  ],
  today,
)
assert.equal(days.length, 7)
assert.equal(days[0], 0)
assert.equal(days[4], 2)
assert.equal(days[6], 1)

const orders = countTodayOrders(
  [
    { created_at: '2026-12-19T10:00:00+03:00', status: 'paid', is_test: false },
    { created_at: '2026-12-19T22:00:00+03:00', status: 'cancelled', is_test: false },
    { created_at: '2026-12-18T23:00:00+03:00', status: 'paid', is_test: false },
    { created_at: '2026-12-19T08:00:00+03:00', status: 'paid', is_test: true },
  ],
  today,
)
assert.equal(orders, 1)

const h = istanbulHourFromIso('2026-12-19T09:30:00+03:00')
assert.equal(h, 9)

const cartRows = [
  { visit_date: today, hours_mask: 0, cart_added: true },
  { visit_date: today, hours_mask: 0, cart_added: false },
  { visit_date: shiftDateKey(today, -1), hours_mask: 0, cart_added: true },
]
assert.equal(countCartSessions(cartRows), 2)
const cartDays = aggregateLast7DayCarts(cartRows, today)
assert.equal(cartDays[6], 1)
assert.equal(cartDays[5], 1)

assert.equal(conversionFromCounts(2, 4, 10), 50)
assert.equal(conversionFromCounts(0, 0, 0), null)

console.log('test-widget-stats: OK')