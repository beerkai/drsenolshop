// ═══════════════════════════════════════════════════════════════
// Telefon widget istatistikleri — saf hesaplama (test edilebilir)
// ═══════════════════════════════════════════════════════════════

import { dateKeyTR, formatTimeTR, shiftDateKey, todayKeyTR } from '@/lib/datetime'
import { isValidReportingOrder } from '@/lib/order-reporting'

export const WIDGET_LIVE_WINDOW_MS = 5 * 60_000

export interface WidgetStatsPayload {
  at: string
  live: number
  today: { visitors: number; carts: number; orders: number }
  hours: number[]
  days: number[]
}

export type VisitDailyRow = {
  visit_date: string
  hours_mask: number | null
  cart_added: boolean | null
}

export function emptyWidgetStats(at = new Date()): WidgetStatsPayload {
  return {
    at: at.toISOString(),
    live: 0,
    today: { visitors: 0, carts: 0, orders: 0 },
    hours: Array<number>(24).fill(0),
    days: Array<number>(7).fill(0),
  }
}

/** hours_mask bitlerinden 24 saatlik ziyaretçi sayısı */
export function aggregateHourlyVisitors(rows: VisitDailyRow[]): number[] {
  const hours = Array<number>(24).fill(0)
  for (const row of rows) {
    const mask = Number(row.hours_mask ?? 0)
    if (!Number.isFinite(mask) || mask <= 0) continue
    for (let h = 0; h < 24; h += 1) {
      if ((mask >> h) & 1) hours[h] += 1
    }
  }
  return hours
}

/** Son 7 gün (en eski → bugün) benzersiz oturum sayıları */
export function aggregateLast7DayVisitors(
  rows: { visit_date: string }[],
  todayKey = todayKeyTR(),
): number[] {
  const keys = Array.from({ length: 7 }, (_, i) => shiftDateKey(todayKey, i - 6))
  const counts = new Map<string, number>()
  for (const k of keys) counts.set(k, 0)
  for (const row of rows) {
    const k = row.visit_date
    if (!counts.has(k)) continue
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return keys.map((k) => counts.get(k) ?? 0)
}

/** Son 7 gün (en eski → bugün) sepete ekleyen benzersiz oturum sayıları */
export function aggregateLast7DayCarts(
  rows: VisitDailyRow[],
  todayKey = todayKeyTR(),
): number[] {
  const keys = Array.from({ length: 7 }, (_, i) => shiftDateKey(todayKey, i - 6))
  const counts = new Map<string, number>()
  for (const k of keys) counts.set(k, 0)
  for (const row of rows) {
    if (!row.cart_added) continue
    const k = row.visit_date
    if (!counts.has(k)) continue
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return keys.map((k) => counts.get(k) ?? 0)
}

export function countCartSessions(rows: VisitDailyRow[]): number {
  let n = 0
  for (const row of rows) {
    if (row.cart_added) n += 1
  }
  return n
}

export function istanbulHourFromIso(iso: string): number {
  const part = formatTimeTR(iso).split(':')[0] ?? '0'
  const h = Number(part)
  return Number.isFinite(h) && h >= 0 && h <= 23 ? h : 0
}

export function countTodayOrders(
  orderRows: { created_at: string; status: string; is_test?: boolean | null }[],
  todayKey = todayKeyTR(),
): number {
  let n = 0
  for (const row of orderRows) {
    if (dateKeyTR(row.created_at) !== todayKey) continue
    if (isValidReportingOrder(row)) n += 1
  }
  return n
}