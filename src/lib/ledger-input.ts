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

/** Hazır etiketler — DB ASCII; ekranda Türkçe İ ile gösterilir. */
export const PLATE_PRESET_DISPLAY = {
  KENDISI: 'KENDİSİ',
  YERLI: 'YERLİ',
  BILINMEYEN: 'BİLİNMEYEN',
} as const

export type PlatePresetKey = keyof typeof PLATE_PRESET_DISPLAY

export const LEDGER_PLATE_PRESETS: ReadonlyArray<{ key: PlatePresetKey; label: (typeof PLATE_PRESET_DISPLAY)[PlatePresetKey] }> = [
  { key: 'KENDISI', label: PLATE_PRESET_DISPLAY.KENDISI },
  { key: 'YERLI', label: PLATE_PRESET_DISPLAY.YERLI },
  { key: 'BILINMEYEN', label: PLATE_PRESET_DISPLAY.BILINMEYEN },
]

/** Veritabanı + API — ASCII; ledger_entries_plate_format_check ile uyumlu. */
export const UNKNOWN_PLATE: PlatePresetKey = 'BILINMEYEN'

/** Kullanıcı arayüzü, CSV/Excel ve mesajlarda gösterilen biçim. */
export const UNKNOWN_PLATE_DISPLAY = PLATE_PRESET_DISPLAY.BILINMEYEN

function plateAsciiKey(plate: string): string {
  return plate.trim().replace(/\s+/g, '').toLocaleUpperCase('tr-TR').replace(/İ/g, 'I')
}

export function matchPlatePresetKey(raw: string): PlatePresetKey | null {
  const key = plateAsciiKey(raw)
  if (key in PLATE_PRESET_DISPLAY) return key as PlatePresetKey
  return null
}

export function isUnknownPlateInput(raw: string): boolean {
  return matchPlatePresetKey(raw) === 'BILINMEYEN'
}

/** Kayıtlı veya taslak plaka bilinmeyen mi (BILINMEYEN veya eski BİLİNMEYEN)? */
export function isUnknownPlate(plate: string): boolean {
  return matchPlatePresetKey(plate) === 'BILINMEYEN'
}

/** Listeler, formlar, export — kullanıcıya Türkçe İ ile göster. */
export function formatPlateForDisplay(plate: string): string {
  const preset = matchPlatePresetKey(plate)
  return preset ? PLATE_PRESET_DISPLAY[preset] : plate
}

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
  const preset = matchPlatePresetKey(raw)
  if (preset) return preset
  let s = raw.toLocaleUpperCase('tr-TR')
  s = s.replace(/[İŞĞÜÖÇ]/g, (c) => TR_TO_ASCII[c] ?? c)
  // Sadece A-Z, 0-9, - kalsın
  s = s.replace(/[^A-Z0-9-]/g, '')
  // Çoklu tire → tek; başta/sonda tire kaldır
  s = s.replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '')
  return s
}

export function isValidPlate(plate: string): boolean {
  if (matchPlatePresetKey(plate)) return true
  const norm = normalizePlate(plate)
  return PLATE_REGEX.test(norm)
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

const SALE_AMOUNT_ERROR = 'Tutar ifadesi geçersiz. Örn. 1250.50, 7675*2 veya 1500/1500'

/**
 * Defter satış alanı girişi: iOS ondalık klavyesindeki virgül → yan yana ayırıcı /.
 * Ondalık için nokta kullanılır (1250.50); virgül bu alanda ondalık sayılmaz.
 */
export function normalizeSaleAmountFieldInput(raw: string): string {
  return raw.replace(/,/g, '/')
}

export type SaleAmountResult =
  | { ok: true; cents: number; display: string }
  | { ok: false; message: string }

/** Kuruş değerini defter alanında gösterilecek metne çevirir. */
export function formatSaleAmountFromCents(centValue: number): string {
  const whole = Math.floor(centValue / 100)
  const frac = centValue % 100
  if (frac === 0) return String(whole)
  return `${whole},${String(frac).padStart(2, '0')}`
}

function normalizeSaleExprOperators(raw: string): string {
  return raw
    .trim()
    .replace(/×/g, '*')
    .replace(/(\d)\s*[xX]\s*(\d)/g, '$1*$2')
    .replace(/\s+/g, '')
}

function looksLikeSaleExpression(s: string): boolean {
  const norm = normalizeSaleExprOperators(s)
  return /[+*/]/.test(norm) || s.includes('/') || /[xX×]/.test(s)
}

/** Çarpanlar TL cinsinden okunur; 7675*2 → 15350 TL. */
function parseSaleProductTl(part: string): number | null {
  const normalized = normalizeSaleExprOperators(part)
  const factors = normalized.split('*').filter(Boolean)
  if (!factors.length) return null
  let productTl = 1
  for (const factor of factors) {
    const c = cents(factor)
    if (c == null || c < 0) return null
    productTl *= c / 100
    if (!Number.isFinite(productTl) || productTl > 99999999.99) return null
  }
  return productTl
}

function tlToCents(tl: number): number | null {
  if (!Number.isFinite(tl) || tl < 0) return null
  const centValue = Math.round(tl * 100)
  return centValue <= 9999999999 ? centValue : null
}

/** Kâğıt defterdeki 1500/1500 → iki payın toplamı (bölme değil). */
function parseSlashSum(term: string): number | null {
  const segments = term.split('/')
  if (segments.length === 1) return tlToCents(parseSaleProductTl(segments[0]) ?? NaN)
  let sumCents = 0
  for (const segment of segments) {
    const c = tlToCents(parseSaleProductTl(segment) ?? NaN)
    if (c == null) return null
    if (sumCents > 9999999999 - c) return null
    sumCents += c
  }
  return sumCents
}

function evalSaleExpression(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (!looksLikeSaleExpression(trimmed)) return cents(trimmed)

  const compact = trimmed.replace(/\s+/g, '')
  if (/^[+*/]/.test(compact) || /[+*/]$/.test(compact) || compact.includes('//')) return null

  const terms = trimmed.split('+').map(t => t.trim()).filter(Boolean)
  if (trimmed.includes('+') && terms.length < 2) return null
  if (!terms.length) return null
  let total = 0
  for (const term of terms) {
    const c = parseSlashSum(term)
    if (c == null) return null
    if (total > 9999999999 - c) return null
    total += c
  }
  return total
}

/** Satış tutarı: düz TL ya da +, *, ×, x ve defter kısayolu / (toplam). */
export function parseSaleAmount(raw: string): SaleAmountResult {
  const centValue = evalSaleExpression(raw)
  if (centValue == null || centValue < 0) {
    return { ok: false, message: SALE_AMOUNT_ERROR }
  }
  return { ok: true, cents: centValue, display: formatSaleAmountFromCents(centValue) }
}

/** Komisyon ve API için TL cinsinden çözülmüş satış. */
export function saleAmountTl(raw: string): number | null {
  const r = parseSaleAmount(raw)
  return r.ok ? r.cents / 100 : null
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
    commission: '', paid: true, guidePaid: true, time: '', note: '' }
}

/** Defter kart alt satırı — kompakt `net/komisyon`, TL ve binlik ayırıcı yok. */
function formatLedgerSplitPart(amount: number): string {
  if (!Number.isFinite(amount)) return '0'
  const n = Math.round(amount * 100) / 100
  if (Number.isInteger(n)) return String(n)
  return String(n)
}

/** Günlük özet satırı — `35.000/4.600` (tr-TR binlik, TL yok). */
export function formatLedgerSummaryNetCommission(net: number, commission: number): string {
  const fmt = (amount: number) => {
    const n = Math.round(amount * 100) / 100
    return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n)
  }
  return `${fmt(net)}/${fmt(commission)}`
}

/** Rehber komisyonu varsa `2500/2500` biçiminde alt satır; yoksa null. */
export function ledgerNetCommissionSubline(entry: {
  has_guide: boolean
  sale_amount: number | string
  guide_commission?: number | string | null
}): string | null {
  if (!entry.has_guide) return null
  const commission = Number(entry.guide_commission ?? 0)
  if (!Number.isFinite(commission) || commission <= 0) return null
  const sale = Number(entry.sale_amount)
  if (!Number.isFinite(sale)) return null
  const net = Math.round((sale - commission) * 100) / 100
  return `${formatLedgerSplitPart(net)}/${formatLedgerSplitPart(commission)}`
}

export function parseLine(line: Line) {
  if (!line || Object.entries(blank()).some(([key, value]) => typeof line[key as keyof Line] !== typeof value))
    throw Error('Eksik veya hatalı satır.')
  if (!uuid.test(line.id)) throw Error('Satır kimliği geçersiz.')
  const plate = normalizePlate(line.plate)
  if (!isValidPlate(plate) || plate.length > 80) {
    throw Error('Plaka veya etiket girin. Örn. 34ABC123, MERCAN-KADIR veya BİLİNMEYEN.')
  }
  const amountParsed = parseSaleAmount(line.amount)
  if (!amountParsed.ok) throw Error(amountParsed.message)
  const amount = amountParsed.cents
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
