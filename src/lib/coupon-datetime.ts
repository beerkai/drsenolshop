// ═══════════════════════════════════════════════════════════════
// Kupon tarihleri — admin formu Europe/Istanbul (+03:00 sabit)
// ═══════════════════════════════════════════════════════════════

import { TR_TZ } from '@/lib/datetime'

const DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: TR_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const LOCAL_INPUT_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/

/** datetime-local değerini İstanbul saati kabul edip timestamptz ISO'ya çevirir. */
export function istanbulLocalInputToIso(local: string): string | null {
  const trimmed = local.trim()
  if (!trimmed) return null
  const m = LOCAL_INPUT_RE.exec(trimmed)
  if (!m) return null
  const [, date, hh, mm] = m
  const h = Number(hh)
  const min = Number(mm)
  if (h < 0 || h > 23 || min < 0 || min > 59) return null
  return `${date}T${hh}:${mm}:00+03:00`
}

/** timestamptz → admin datetime-local (İstanbul). */
export function isoToIstanbulLocalInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return ''
  const date = DATE_FMT.format(d)
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: TR_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
  const normalized = time.startsWith('24') ? `00${time.slice(2)}` : time
  return `${date}T${normalized}`
}

/** Liste görünümü — tarih + saat (İstanbul). */
export function formatCouponDateTimeTR(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return iso
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: TR_TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}