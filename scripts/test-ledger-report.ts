import assert from 'node:assert/strict'
import { __defterPrintLayoutTest } from '../src/lib/defter-print-layout'
import { __ledgerReportTest, type LedgerReportSnapshot } from '../src/lib/ledger-report'
import type { LedgerEntry } from '../src/lib/ledger'

const { defterPrintPageRule, defterPrintDensity, defterPrintFillPage, defterPrintTrendBuckets, defterPrintNarrative } = __defterPrintLayoutTest

function minimalReport(mode: LedgerReportSnapshot['mode'], extra?: Partial<LedgerReportSnapshot>): LedgerReportSnapshot {
  return {
    ok: true,
    mode,
    title: 'Test',
    subtitle: 'Test',
    from: '2026-03-01',
    to: '2026-03-31',
    generatedAt: '2026-03-15T12:00:00.000Z',
    fingerprint: '0:',
    summary: {
      entryCount: 0,
      totalSale: 0,
      cashSale: 0,
      cardSale: 0,
      guideCommissionTotal: 0,
      netToUs: 0,
      receivable: 0,
      payable: 0,
      guidedSale: 0,
      unguidedSale: 0,
      guidedCount: 0,
      unguidedCount: 0,
    },
    dailyTrend: [],
    paymentBreakdown: [],
    guideCompare: [],
    byEmployee: [],
    byPlateTop: [],
    daily: null,
    ...extra,
  }
}

assert.equal(defterPrintPageRule(minimalReport('today')), 'single')
assert.equal(defterPrintPageRule(minimalReport('live')), 'single')
assert.equal(defterPrintPageRule(minimalReport('month')), 'multi')
assert.equal(
  defterPrintPageRule(minimalReport('range', { from: '2026-03-01', to: '2026-03-01' })),
  'single',
)
assert.equal(
  defterPrintPageRule(minimalReport('range', { from: '2026-03-01', to: '2026-03-10' })),
  'multi',
)

const denseDaily = minimalReport('today', {
  from: '2026-03-01',
  to: '2026-03-01',
  summary: { ...minimalReport('today').summary, entryCount: 60 },
  daily: {
    date: '2026-03-01',
    dateLabel: '1 Mart 2026',
    isHistoricalDailyReport: false,
    entries: Array.from({ length: 50 }, (_, i) => ({
      id: String(i),
      entry_date: '2026-03-01',
      entry_time: '10:00',
      plate: '34ABC123',
      employee_name: 'Ali',
      employee_id: null,
      payment_method: 'cash' as const,
      sale_amount: 100,
      has_guide: false,
      guide_commission: null,
      customer_paid: true,
      guide_paid: true,
      notes: null,
      created_by_email: null,
      created_at: '2026-03-01T07:00:00Z',
      updated_at: null,
    })) as LedgerEntry[],
    plates: Array.from({ length: 20 }, (_, i) => ({
      key: String(i),
      label: `34ABC${i}`,
      count: 1,
      totalSale: 100,
      guideCommission: 0,
      netToUs: 100,
    })),
    ecommerce: {
      orderCount: 5,
      totalRevenue: 500,
      orders: [],
    },
  },
})
assert.equal(defterPrintDensity(denseDaily), 'dense')
assert.equal(defterPrintFillPage(denseDaily), false)
assert.equal(defterPrintFillPage(minimalReport('today')), true)

const longTrend = Array.from({ length: 200 }, (_, i) => {
  const day = String((i % 28) + 1).padStart(2, '0')
  const month = String(Math.floor(i / 28) + 1).padStart(2, '0')
  return {
    date: `2026-${month}-${day}`,
    entryCount: 2,
    totalSale: 1000,
    guideCommission: 100,
    netToUs: 900,
  }
})
const buckets = defterPrintTrendBuckets(longTrend)
assert.equal(buckets.grain, 'month')
assert.ok(buckets.buckets.length <= 12)
assert.ok(defterPrintNarrative(minimalReport('today', { from: '2026-12-20', to: '2026-12-20' })).includes('satış'))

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