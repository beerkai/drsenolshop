// ═══════════════════════════════════════════════════════════════
// Günlük mutabakat metin formatı (kimlik yok)
// ═══════════════════════════════════════════════════════════════

import assert from 'node:assert/strict'
import {
  formatDailyReconciliationText,
  type DailyReconciliationTotals,
} from '../src/lib/meta/daily-reconciliation'

const sample: DailyReconciliationTotals = {
  date: '2026-12-22',
  timezone: 'Europe/Istanbul',
  orders: {
    tahsil_edildi: { count: 2, total_try: 3500 },
    bekliyor: { count: 1, total_try: 900 },
    iptal: { count: 0, total_try: 0 },
    iade: { count: 0, total_try: 0 },
    paytr_onayli: { count: 2, total_try: 3500 },
  },
  meta: {
    purchase_sent: 1,
    purchase_failed: 0,
    purchase_skipped: 1,
    initiate_checkout_sent: 3,
  },
  ads: {
    'matcha-blend': { tahsil_edildi_count: 1, tahsil_edildi_total_try: 1050 },
    'klasik-tanisma-paketi': { tahsil_edildi_count: 0, tahsil_edildi_total_try: 0 },
    'superblend-5': { tahsil_edildi_count: 1, tahsil_edildi_total_try: 2450 },
  },
}

const text = formatDailyReconciliationText(sample)
assert.ok(text.includes('Tarih (TR): 2026-12-22'))
assert.ok(text.includes('PayTR onaylı'))
assert.ok(!text.includes('order_number'))
assert.ok(!text.includes('DS-'))

console.log('test-meta-reconciliation: tüm kontroller geçti')
console.log('\n' + text)