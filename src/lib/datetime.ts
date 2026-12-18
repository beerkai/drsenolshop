// ═══════════════════════════════════════════════════════════════
// Türkiye saat dilimine sabitlenmiş tarih yardımcıları
// ─ Vercel sunucusu UTC çalışıyor; tarihi `Europe/Istanbul` ile
//   hesaplamazsak gece yarısına yakın saatlerde "bugün" dünü gösterir.
// ─ Hem sunucu hem client'tan aynı sonucu döndürür.
// ═══════════════════════════════════════════════════════════════

export const TR_TZ = 'Europe/Istanbul'

const DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: TR_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const TIME_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: TR_TZ,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

/** Türkiye'de bugün — YYYY-MM-DD */
export function todayKeyTR(): string {
  return DATE_FMT.format(new Date())
}

/** İstanbul gününün başlangıcı — timestamptz sorguları için */
export function istanbulDayStartIso(dateKey = todayKeyTR()): string {
  return `${dateKey}T00:00:00+03:00`
}

/** Saat, Europe/Istanbul */
export function formatTimeTR(d: Date | string): string {
  const dd = typeof d === 'string' ? new Date(d) : d
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: TR_TZ,
    hour: '2-digit',
    minute: '2-digit',
  }).format(dd)
}

/** Türkiye saatiyle verilen Date'i YYYY-MM-DD'ye çevirir */
export function dateKeyTR(d: Date | string): string {
  const dd = typeof d === 'string' ? new Date(d) : d
  return DATE_FMT.format(dd)
}

/** Türkiye saatiyle şu anki saat — HH:MM:SS */
export function nowTimeTR(): string {
  // en-GB 00-23 saat formatı. Bazı runtime'lar 24:00:00 dönebilir.
  const t = TIME_FMT.format(new Date())
  return t.startsWith('24') ? '00' + t.slice(2) : t
}

/** Bir tarihin haftasının pazartesini bul — input YYYY-MM-DD */
export function mondayOf(dateKey: string): string {
  const d = new Date(dateKey + 'T12:00:00')
  const day = d.getDay() // 0=Pazar, 1=Pzt...
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return DATE_FMT.format(d)
}

/** Verilen tarihten N gün önce/sonra — UTC-12:00 sabitiyle tarih atlamasından kaçar */
export function shiftDateKey(dateKey: string, days: number): string {
  const d = new Date(dateKey + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return DATE_FMT.format(d)
}

/** İki tarih arası tüm günleri liste — inclusive */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = []
  let cur = from
  let safety = 400
  while (cur <= to && safety-- > 0) {
    out.push(cur)
    cur = shiftDateKey(cur, 1)
  }
  return out
}

/** Takvim ayı — Europe/Istanbul, 1–12 */
export function currentMonthYearTR(): { year: number; month: number } {
  const key = todayKeyTR()
  const [y, m] = key.split('-').map((p) => Number(p))
  return { year: y, month: m }
}

export function parseMonthYearParams(
  yearRaw?: string,
  monthRaw?: string,
): { year: number; month: number } {
  const fallback = currentMonthYearTR()
  const year = Number(yearRaw)
  const month = Number(monthRaw)
  if (!Number.isFinite(year) || year < 2020 || year > 2100) return fallback
  if (!Number.isFinite(month) || month < 1 || month > 12) return fallback
  return { year, month }
}

/** Seçilen ayın [başlangıç, sonraki ay) ISO aralığı — TSİ gece yarısı */
export function istanbulMonthRange(year: number, month: number): {
  startIso: string
  endExclusiveIso: string
  dayKeys: string[]
  label: string
} {
  const monthPad = String(month).padStart(2, '0')
  const startKey = `${year}-${monthPad}-01`
  const next =
    month === 12
      ? { year: year + 1, month: 1 }
      : { year, month: month + 1 }
  const nextPad = String(next.month).padStart(2, '0')
  const endExclusiveIso = `${next.year}-${nextPad}-01T00:00:00+03:00`
  const lastKey = shiftDateKey(endExclusiveIso.slice(0, 10), -1)
  const dayKeys = daysBetween(startKey, lastKey)
  const label = new Intl.DateTimeFormat('tr-TR', {
    timeZone: TR_TZ,
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${startKey}T12:00:00+03:00`))
  return {
    startIso: istanbulDayStartIso(startKey),
    endExclusiveIso,
    dayKeys,
    label,
  }
}
