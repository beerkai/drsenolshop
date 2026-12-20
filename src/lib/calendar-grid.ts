// ═══════════════════════════════════════════════════════════════
// Takvim ızgarası — YYYY-MM-DD (TSİ gün anahtarı ile uyumlu)
// ═══════════════════════════════════════════════════════════════

import { shiftDateKey } from '@/lib/datetime'

const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/

export function parseDateKey(key: string): { year: number; month: number; day: number } | null {
  const m = KEY_RE.exec(key)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { year, month, day }
}

export function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Pazartesi ile başlayan hafta başlıkları */
export const WEEKDAYS_TR = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'] as const

/** Ay için 6x7 hücre (null = boş padding) */
export function monthGrid(year: number, month: number): (string | null)[] {
  const firstKey = toDateKey(year, month, 1)
  const first = new Date(firstKey + 'T12:00:00')
  const dow = first.getDay() // 0 Pazar
  const mondayOffset = dow === 0 ? 6 : dow - 1
  const cells: (string | null)[] = []
  for (let i = 0; i < mondayOffset; i++) cells.push(null)
  let cur = firstKey
  let guard = 40
  while (guard-- > 0) {
    const p = parseDateKey(cur)
    if (!p || p.month !== month) break
    cells.push(cur)
    cur = shiftDateKey(cur, 1)
  }
  while (cells.length < 42) cells.push(null)
  return cells.slice(0, 42)
}

export function compareDateKeys(a: string, b: string): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export function isDateKeyInRange(key: string, min?: string, max?: string): boolean {
  if (min && compareDateKeys(key, min) < 0) return false
  if (max && compareDateKeys(key, max) > 0) return false
  return true
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  let y = year
  let m = month + delta
  while (m < 1) {
    m += 12
    y -= 1
  }
  while (m > 12) {
    m -= 12
    y += 1
  }
  return { year: y, month: m }
}

export function monthTitleTR(year: number, month: number): string {
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    month: 'long',
    year: 'numeric',
  }).format(new Date(toDateKey(year, month, 1) + 'T12:00:00+03:00'))
}