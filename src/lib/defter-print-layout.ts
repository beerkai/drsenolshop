// Defter raporu yazdırma — sayfa kuralı, yoğunluk ve okunaklı trend (saf fonksiyonlar)

import type { DailyTrendRow, LedgerReportSnapshot } from './ledger-report'

export type DefterPrintPageRule = 'single' | 'multi'

export type DefterPrintDensity = 'comfortable' | 'compact' | 'dense'

export interface DefterPrintTrendBucket {
  key: string
  label: string
  entryCount: number
  totalSale: number
  guideCommission: number
  netToUs: number
}

/** Günlük / canlı / tek günlük aralık → tek A4; aylık ve çok günlük aralık → çok sayfa */
export function defterPrintPageRule(report: LedgerReportSnapshot): DefterPrintPageRule {
  if (report.mode === 'today' || report.mode === 'live') return 'single'
  if (report.mode === 'range' && report.from === report.to) return 'single'
  return 'multi'
}

/** Tek sayfaya sığdırmak için satır sayısına göre yazı boyutu */
export function defterPrintDensity(report: LedgerReportSnapshot): DefterPrintDensity {
  if (defterPrintPageRule(report) !== 'single') return 'comfortable'

  const daily = report.daily
  let units = report.summary.entryCount
  if (daily) {
    units += daily.plates.length
    units += daily.ecommerce?.orders.length ?? 0
    units += Math.ceil(daily.entries.length / 3)
    units += report.byEmployee.length
  } else {
    units += report.byPlateTop.length
  }

  if (units > 55) return 'dense'
  if (units > 28) return 'compact'
  return 'comfortable'
}

/** Tek A4 özetinde sayfayı dolu göstermek (çok yoğun günler hariç) */
export function defterPrintFillPage(report: LedgerReportSnapshot): boolean {
  return defterPrintPageRule(report) === 'single' && defterPrintDensity(report) !== 'dense'
}

function monthLabel(dateKey: string): string {
  const month = Number(dateKey.slice(5, 7))
  const names = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
  return names[month - 1] ?? dateKey.slice(5, 7)
}

function weekLabel(start: string, end: string): string {
  const a = start.slice(8)
  const b = end.slice(8)
  if (start.slice(0, 7) === end.slice(0, 7)) return `${a}–${b}`
  return `${a}.${start.slice(5, 7)}–${b}.${end.slice(5, 7)}`
}

/**
 * Uzun dönemlerde günlük ince çubuklar A4'te okunmaz.
 * 45 günden uzun aralık haftaya, 120 günden uzun aralık aya toplanır.
 */
export function defterPrintTrendBuckets(rows: DailyTrendRow[]): {
  buckets: DefterPrintTrendBucket[]
  grain: 'day' | 'week' | 'month'
} {
  if (rows.length <= 45) {
    return {
      grain: 'day',
      buckets: rows.map((r) => ({
        key: r.date,
        label: r.date.slice(8),
        entryCount: r.entryCount,
        totalSale: r.totalSale,
        guideCommission: r.guideCommission,
        netToUs: r.netToUs,
      })),
    }
  }

  const grain: 'week' | 'month' = rows.length > 120 ? 'month' : 'week'
  const map = new Map<string, DefterPrintTrendBucket & { start: string; end: string }>()

  for (const row of rows) {
    let key: string
    if (grain === 'month') {
      key = row.date.slice(0, 7)
    } else {
      const dt = new Date(row.date + 'T12:00:00Z')
      const day = dt.getUTCDay() || 7
      const monday = new Date(dt)
      monday.setUTCDate(dt.getUTCDate() - day + 1)
      key = monday.toISOString().slice(0, 10)
    }
    const prev = map.get(key)
    if (!prev) {
      map.set(key, {
        key,
        label: grain === 'month' ? monthLabel(row.date) : row.date.slice(8),
        entryCount: row.entryCount,
        totalSale: row.totalSale,
        guideCommission: row.guideCommission,
        netToUs: row.netToUs,
        start: row.date,
        end: row.date,
      })
    } else {
      prev.entryCount += row.entryCount
      prev.totalSale += row.totalSale
      prev.guideCommission += row.guideCommission
      prev.netToUs += row.netToUs
      prev.end = row.date
      if (grain === 'week') prev.label = weekLabel(prev.start, prev.end)
    }
  }

  return {
    grain,
    buckets: [...map.values()].map(({ start: _s, end: _e, ...bucket }) => bucket),
  }
}

export function defterPrintNarrative(report: LedgerReportSnapshot): string {
  const s = report.summary
  const period =
    report.from === report.to
      ? report.from.split('-').reverse().join('.')
      : `${report.from.split('-').reverse().join('.')} – ${report.to.split('-').reverse().join('.')}`
  const cashShare = s.totalSale > 0 ? Math.round((s.cashSale / s.totalSale) * 100) : 0
  const guidedShare = s.entryCount > 0 ? Math.round((s.guidedCount / s.entryCount) * 100) : 0
  return (
    `${period}: ${s.entryCount} satış, toplam ${formatPlain(s.totalSale)}. ` +
    `Rehber komisyonu ${formatPlain(s.guideCommissionTotal)}; bize kalan ${formatPlain(s.netToUs)}. ` +
    `Nakit ${formatPlain(s.cashSale)} (%${cashShare}), kart ${formatPlain(s.cardSale)}. ` +
    `Rehberli ${s.guidedCount} kayıt (%${guidedShare}), rehbersiz ${s.unguidedCount}. ` +
    `Müşteri alacağı ${formatPlain(s.receivable)}, rehber borcu ${formatPlain(s.payable)}.`
  )
}

function formatPlain(amount: number): string {
  return `${Math.round(amount).toLocaleString('tr-TR')} TL`
}

export const __defterPrintLayoutTest = {
  defterPrintPageRule,
  defterPrintDensity,
  defterPrintFillPage,
  defterPrintTrendBuckets,
  defterPrintNarrative,
}
