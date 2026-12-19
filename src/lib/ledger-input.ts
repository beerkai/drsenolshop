/** Rehber payı 0–1. Kayıt yoksa veya kolon dolu değilse %50. */
export function guideCommissionRate(emp: { guide_commission_rate?: number | string | null } | null | undefined): number {
  const n = Number(emp?.guide_commission_rate ?? 0.5)
  if (!Number.isFinite(n) || n < 0 || n > 1) return 0.5
  return n
}

// ─── Plaka / Etiket Normalize ───────────────────────────────────
// İki tip kabul edilir:
//   1) Geleneksel TR plakası: 34BRK1234 (2 rakam, 1-3 harf, 1-4 rakam)
//   2) Serbest etiket (tur şirketi-rehber): MERCAN-KADIR
//      → harf+rakam segmentleri tire ile bağlanır
// Boşluk + .,!? gibi özel karakterler atılır, sadece A-Z, 0-9, - kalır.
// Türkçe karakterler ASCII'ye: İ→I, Ş→S, Ğ→G, Ü→U, Ö→O, Ç→C
const PLATE_REGEX = /^(?:[0-9]{2}[A-Z]{1,3}[0-9]{1,4}|[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*)$/

const TR_TO_ASCII: Record<string, string> = {
  'İ': 'I',
  'Ş': 'S',
  'Ğ': 'G',
  'Ü': 'U',
  'Ö': 'O',
  'Ç': 'C',
}

export function normalizePlate(raw: string): string {
  if (!raw) return ''
  let s = raw.toLocaleUpperCase('tr-TR')
  s = s.replace(/[İŞĞÜÖÇ]/g, (c) => TR_TO_ASCII[c] ?? c)
  // Sadece A-Z, 0-9, - kalsın
  s = s.replace(/[^A-Z0-9-]/g, '')
  // Çoklu tire → tek; başta/sonda tire kaldır
  s = s.replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '')
  return s
}

export function isValidPlate(plate: string): boolean {
  return PLATE_REGEX.test(plate)
}

export const FIRST_DAY = '2026-01-01'
export const MAX_BATCH = 100
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
  const day = new Date(value + 'T00:00:00Z')
  return Number.isFinite(day.valueOf()) && day.toISOString().slice(0, 10) === value
}

// Türkçe binlik ve ondalık ayraçları. Nokta tek başına da ondalık olabilir.
export function cents(text: string): number | null {
  const s = text.trim()
  if (!/^(?:\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)$/.test(s)) return null
  const normalized = /\.\d{3}/.test(s) ? s.replaceAll('.', '') : s
  const [whole, fraction = ''] = normalized.split(/[.,]/)
  const value = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return value <= 9999999999 ? value : null
}

export type Line = {
  id: string
  plate: string
  amount: string
  employee: string
  card: boolean
  guide: boolean
  commission: string
  automatic?: boolean
  paid: boolean
  guidePaid: boolean
  time: string
  note: string
}

export function blank(): Line {
  return { id: '', plate: '', amount: '', employee: '', card: false, guide: false,
    commission: '', paid: true, guidePaid: false, time: '', note: '' }
}

export function parseLine(line: Line) {
  if (!line || Object.entries(blank()).some(([key, value]) => typeof line[key as keyof Line] !== typeof value))
    throw Error('Eksik veya hatalı satır.')
  if (!uuid.test(line.id)) throw Error('Satır kimliği geçersiz.')
  const plate = normalizePlate(line.plate)
  if (!isValidPlate(plate) || plate.length > 80) throw Error('Plaka veya etiket girin. Örn. 34ABC123 ya da MERCAN-KADIR.')
  const amount = cents(line.amount)
  if (amount == null) throw Error('Tutarı kontrol edin. Örn. 1250,50')
  const fee = line.guide ? cents(line.commission) : null
  if (line.guide && (fee == null || fee > amount)) throw Error('Komisyon 0 ile satış tutarı arasında olmalı.')
  if (line.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(line.time)) throw Error('Saat geçersiz.')
  if (line.note.length > 1000) throw Error('Not en fazla 1000 karakter olabilir.')
  return {
    id: line.id, plate, entry_time: line.time ? line.time + ':00' : null,
    employee_id: line.employee || null, payment_method: line.card ? 'card' : 'cash',
    sale_amount: amount / 100, has_guide: line.guide, guide_commission: fee == null ? null : fee / 100,
    customer_paid: line.paid, guide_paid: line.guide && line.guidePaid, notes: line.note.trim() || null,
  }
}
