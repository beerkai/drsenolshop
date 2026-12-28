// ═══════════════════════════════════════════════════════════════
// Admin not hatırlatıcı — Europe/Istanbul ↔ datetime-local
// ═══════════════════════════════════════════════════════════════

import { TR_TZ, dateKeyTR, shiftDateKey } from './datetime'

const PARTS_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: TR_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function partsToMap(d: Date): Record<string, string> {
  const map: Record<string, string> = {}
  for (const p of PARTS_FMT.formatToParts(d)) {
    if (p.type !== 'literal') map[p.type] = p.value
  }
  return map
}

/** timestamptz → `YYYY-MM-DDTHH:mm` (İstanbul) */
export function isoToDatetimeLocalTr(iso: string | null | undefined): string {
  if (!iso) return ''
  const m = partsToMap(new Date(iso))
  const hour = m.hour?.startsWith('24') ? '00' : (m.hour ?? '00')
  return `${m.year}-${m.month}-${m.day}T${hour}:${m.minute ?? '00'}`
}

/** `YYYY-MM-DDTHH:mm` İstanbul sabit +03 → ISO */
export function datetimeLocalTrToIso(value: string | null | undefined): string | null {
  if (!value?.trim()) return null
  const v = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null
  return `${v}:00+03:00`
}

export function formatRemindAtTr(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    timeZone: TR_TZ,
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isReminderDue(iso: string | null, reminderDoneAt: string | null): boolean {
  if (!iso || reminderDoneAt) return false
  return new Date(iso).getTime() <= Date.now()
}

/** Preset: +1 saat (İstanbul duvar saati mantığı — şu an + 1h UTC tabanlı) */
export function presetRemindPlusHours(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString()
}

/** Bugün veya yarın belirli saat — İstanbul */
export function presetRemindIstanbulClock(dayOffset: number, hour: number, minute = 0): string {
  const key = shiftDateKey(dateKeyTR(new Date()), dayOffset)
  const pad = (n: number) => String(n).padStart(2, '0')
  const local = `${key}T${pad(hour)}:${pad(minute)}`
  const iso = datetimeLocalTrToIso(local)
  return iso ?? new Date().toISOString()
}