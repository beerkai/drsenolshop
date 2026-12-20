// Defter raporu yazdırma — sayfa kuralı ve yoğunluk (saf fonksiyonlar)

import type { LedgerReportSnapshot } from './ledger-report'

export type DefterPrintPageRule = 'single' | 'multi'

export type DefterPrintDensity = 'comfortable' | 'compact' | 'dense'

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

export const __defterPrintLayoutTest = {
  defterPrintPageRule,
  defterPrintDensity,
  defterPrintFillPage,
}