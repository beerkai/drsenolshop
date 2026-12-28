// ═══════════════════════════════════════════════════════════════
// Defter (ledger) — sunucu DB helper'ları
// ─ Sadece sunucu tarafı, service_role
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from './supabase'
import { todayKeyTR, nowTimeTR, daysBetween } from './datetime'

import { isUnknownPlate, normalizePlate, isValidPlate, parseSaleAmount } from './ledger-input'

/** API gövdesinden satış tutarını TL cinsinden çöz (düz sayı veya ifade metni). */
export function resolveSaleAmountTl(value: unknown): number | null {
  if (typeof value === 'string') {
    const parsed = parseSaleAmount(value)
    return parsed.ok ? parsed.cents / 100 : null
  }
  const sale = Number(value)
  if (!Number.isFinite(sale)) return null
  return sale
}

// ─── Tipler ─────────────────────────────────────────────────────
export interface Employee {
  id: string
  name: string
  role: string | null
  is_active: boolean
  display_order: number | null
  guide_commission_rate?: number | string | null
  created_at: string
  updated_at: string | null
}

export interface LedgerEntry {
  id: string
  entry_date: string         // YYYY-MM-DD
  entry_time: string | null  // HH:MM:SS
  plate: string              // 34BED961
  employee_id: string | null
  employee_name: string | null
  payment_method: 'cash' | 'card'
  sale_amount: number
  has_guide: boolean
  guide_commission: number | null
  customer_paid: boolean
  guide_paid: boolean
  notes: string | null
  created_by_email: string | null
  created_at: string
  updated_at: string | null
}

export interface LedgerSummary {
  entryCount: number
  totalSale: number
  cashSale: number
  cardSale: number
  guideCommissionTotal: number
  receivable: number
  payable: number
  unpaidCustomers: number
  unpaidGuides: number
}

// ─── Employees ──────────────────────────────────────────────────

export async function listEmployees(opts: { activeOnly?: boolean } = {}): Promise<Employee[]> {
  if (!isSupabaseConfigured()) return []
  const supabase = getSupabaseAdmin()
  let q = supabase
    .from('employees')
    .select('*')
    .order('display_order', { ascending: true, nullsFirst: false })
    .order('name', { ascending: true })
  if (opts.activeOnly !== false) q = q.eq('is_active', true)
  const { data } = await q
  return ((data ?? []) as Employee[])
}

export async function createEmployee(name: string, role: string | null = 'satış'): Promise<Employee | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = getSupabaseAdmin()
  const trimmed = name.trim()
  if (!trimmed) return null
  const { data } = await supabase
    .from('employees')
    .insert({ name: trimmed, role: role?.trim() || null, is_active: true })
    .select()
    .single()
  return (data as Employee) ?? null
}

export async function updateEmployee(id: string, patch: Partial<Pick<Employee, 'name' | 'role' | 'is_active' | 'display_order'>>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('employees').update(patch).eq('id', id)
  return !error
}

// ─── Ledger Entries ─────────────────────────────────────────────

export interface ListLedgerOptions {
  date?: string             // YYYY-MM-DD (verilmezse bugün)
  dateFrom?: string         // dateTo ile birlikte aralık
  dateTo?: string
  plate?: string            // tam veya prefix
  employeeId?: string
  paymentMethod?: 'cash' | 'card'
  unpaidCustomerOnly?: boolean
  unpaidGuideOnly?: boolean
  search?: string           // plaka, çalışan, not
  limit?: number
  offset?: number
}

export async function listLedgerEntries(opts: ListLedgerOptions = {}): Promise<{ entries: LedgerEntry[]; total: number }> {
  if (!isSupabaseConfigured()) return { entries: [], total: 0 }
  const supabase = getSupabaseAdmin()
  const { limit = 200, offset = 0 } = opts

  // Count
  let countQuery = supabase.from('ledger_entries').select('id', { count: 'exact', head: true })
  countQuery = applyFilters(countQuery, opts) as typeof countQuery
  const { count } = await countQuery

  // Data
  let q = supabase.from('ledger_entries').select('*')
  q = applyFilters(q, opts) as typeof q
  // Eklenme sırasına göre (kronolojik): en eski üstte, en yeni en altta.
  // Defter mantığı — yeni kayıt en sona düşer.
  q = q.order('entry_date', { ascending: false })
       .order('entry_time', { ascending: true })
       .order('created_at', { ascending: true })
       .order('id')
       .range(offset, offset + limit - 1)

  const { data } = await q
  return { entries: (data ?? []) as LedgerEntry[], total: count ?? 0 }
}

// PostgrestFilterBuilder generic'i karmaşık; runtime'da yeterince tip-güvenli.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyFilters(q: any, opts: ListLedgerOptions): any {
  if (opts.date) q = q.eq('entry_date', opts.date)
  if (opts.dateFrom) q = q.gte('entry_date', opts.dateFrom)
  if (opts.dateTo) q = q.lte('entry_date', opts.dateTo)
  if (opts.plate) {
    const p = normalizePlate(opts.plate)
    if (p.length >= 2) q = q.like('plate', `${p}%`)
  }
  if (opts.employeeId) q = q.eq('employee_id', opts.employeeId)
  if (opts.paymentMethod) q = q.eq('payment_method', opts.paymentMethod)
  if (opts.unpaidCustomerOnly) q = q.eq('customer_paid', false)
  if (opts.unpaidGuideOnly) q = q.eq('guide_paid', false).eq('has_guide', true)
  if (opts.search) {
    const term = String(opts.search).replace(/[^\p{L}\p{N} -]/gu, ' ').trim().slice(0, 100)
    if (term) {
      const filters = ['notes.ilike.*' + term + '*', 'employee_name.ilike.*' + term + '*']
      const plate = normalizePlate(term)
      if (plate) filters.push('plate.ilike.*' + plate + '*')
      q = q.or(filters.join(','))
    }
  }
  return q
}

export async function getLedgerSummary(date: string): Promise<LedgerSummary> {
  if (!isSupabaseConfigured()) return emptySummary()
  return summarize(await periodRows(date, date))
}

/** Tümü + arama: tek gün yerine bugüne kadar tüm kayıtlar */
export function isCrossDateLedgerSearch(filter: string | undefined, search?: string): boolean {
  return (filter ?? 'all') === 'all' && Boolean(search?.trim())
}

/** Filtre/arama ile eşleşen satırların özeti (sayfalama hariç) */
export async function getLedgerSummaryForFilters(opts: ListLedgerOptions): Promise<LedgerSummary> {
  if (!isSupabaseConfigured()) return emptySummary()
  return summarize(await filteredPeriodRows(opts))
}

async function filteredPeriodRows(opts: ListLedgerOptions): Promise<PeriodRow[]> {
  const rows: PeriodRow[] = []
  for (;;) {
    let q = getSupabaseAdmin().from('ledger_entries')
      .select('payment_method, sale_amount, has_guide, guide_commission, customer_paid, guide_paid', { count: 'exact' })
    q = applyFilters(q, opts) as typeof q
    const { data, error, count } = await q.order('id').range(rows.length, rows.length + 999)
    if (error || count === null) throw Error('Defter özeti okunamadı.')
    rows.push(...((data ?? []) as PeriodRow[]))
    if (rows.length === count) return rows
    if (!data?.length || rows.length > count) throw Error('Defter değişti. Tekrar deneyin.')
  }
}

type DatedRow = PeriodRow & { entry_date: string }

// Supabase tek cevapta dönen satır sayısını sınırlayabilir.
async function periodRows(from: string, to: string): Promise<DatedRow[]> {
  const rows: DatedRow[] = []
  for (;;) {
    const { data, error, count } = await getSupabaseAdmin().from('ledger_entries')
      .select('entry_date, payment_method, sale_amount, has_guide, guide_commission, customer_paid, guide_paid', { count: 'exact' })
      .gte('entry_date', from).lte('entry_date', to).order('id').range(rows.length, rows.length + 999)
    if (error || count === null) throw Error('Defter özeti okunamadı.')
    rows.push(...data)
    if (rows.length === count) return rows
    if (!data.length || rows.length > count) throw Error('Defter değişti. Tekrar deneyin.')
  }
}

function summarize(rows: PeriodRow[]): LedgerSummary {
  const s = emptySummary()
  for (const r of rows) {
    s.entryCount++
    const amt = Number(r.sale_amount ?? 0)
    s.totalSale += amt
    if (r.payment_method === 'cash') s.cashSale += amt
    else if (r.payment_method === 'card') s.cardSale += amt
    if (r.has_guide && r.guide_commission != null) s.guideCommissionTotal += Number(r.guide_commission)
    if (!r.customer_paid) s.receivable += amt
    if (r.has_guide && !r.guide_paid) s.payable += Number(r.guide_commission ?? 0)
    if (!r.customer_paid) s.unpaidCustomers++
    if (r.has_guide && !r.guide_paid) s.unpaidGuides++
  }
  return s
}

function emptySummary(): LedgerSummary {
  return {
    entryCount: 0,
    totalSale: 0,
    cashSale: 0,
    cardSale: 0,
    guideCommissionTotal: 0,
    receivable: 0,
    payable: 0,
    unpaidCustomers: 0,
    unpaidGuides: 0,
  }
}

// ─── Yeni kayıt ─────────────────────────────────────────────────
export interface CreateLedgerInput {
  entry_date?: string         // YYYY-MM-DD; default bugün
  entry_time?: string         // HH:MM; default şimdi
  plate: string               // ham (normalize edilecek)
  employee_id?: string | null
  payment_method: 'cash' | 'card'
  sale_amount: number | string
  has_guide?: boolean
  guide_commission?: number | null
  customer_paid?: boolean
  guide_paid?: boolean
  notes?: string | null
}

export type CreateLedgerResult =
  | { ok: true; entry: LedgerEntry }
  | { ok: false; code: 'INVALID_INPUT' | 'INVALID_PLATE' | 'DB_ERROR' | 'NO_CONFIG'; message: string; details?: unknown }

export async function createLedgerEntry(input: CreateLedgerInput, createdByEmail: string): Promise<CreateLedgerResult> {
  if (!isSupabaseConfigured()) return { ok: false, code: 'NO_CONFIG', message: 'Supabase yapılandırılmamış.' }

  const errors: string[] = []
  const plate = normalizePlate(input.plate ?? '')
  if (!plate) errors.push('Plaka gerekli.')
  else if (!isValidPlate(plate)) errors.push('Plaka/etiket formatı geçersiz. Örn: 34BRK1234, MERCAN-KADIR veya BİLİNMEYEN')

  const sale = resolveSaleAmountTl(input.sale_amount)
  if (sale == null || sale < 0) errors.push('Satış miktarı geçersiz.')

  if (input.payment_method !== 'cash' && input.payment_method !== 'card') {
    errors.push('Ödeme yöntemi geçersiz.')
  }

  const hasGuide = Boolean(input.has_guide)
  let guideCommission: number | null = null
  if (hasGuide) {
    const c = input.guide_commission != null ? Number(input.guide_commission) : NaN
    if (!Number.isFinite(c) || c < 0) errors.push('Rehber komisyonu geçersiz.')
    else guideCommission = c
  }

  if (errors.length > 0) {
    if (errors.some((e) => e.includes('format'))) {
      return { ok: false, code: 'INVALID_PLATE', message: errors.join(' ') }
    }
    return { ok: false, code: 'INVALID_INPUT', message: errors.join(' ') }
  }

  // Çalışan snapshot ismi
  let employeeName: string | null = null
  if (input.employee_id) {
    const supabase = getSupabaseAdmin()
    const { data: emp } = await supabase.from('employees').select('name').eq('id', input.employee_id).maybeSingle()
    employeeName = emp?.name ?? null
  }

  // Tarih ve saat Türkiye saat dilimine kilitli — UTC sunucu drift'ini önler
  const dateKey = input.entry_date ?? todayKeyTR()
  const timeKey = input.entry_time ?? nowTimeTR()

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('ledger_entries')
    .insert({
      entry_date: dateKey,
      entry_time: timeKey,
      plate,
      employee_id: input.employee_id ?? null,
      employee_name: employeeName,
      payment_method: input.payment_method,
      sale_amount: sale,
      has_guide: hasGuide,
      guide_commission: guideCommission,
      customer_paid: Boolean(input.customer_paid),
      guide_paid: Boolean(input.guide_paid),
      notes: input.notes?.trim() || null,
      created_by_email: createdByEmail,
    })
    .select()
    .single()

  if (error || !data) {
    return { ok: false, code: 'DB_ERROR', message: 'Kayıt oluşturulamadı.', details: error?.message }
  }
  return { ok: true, entry: data as LedgerEntry }
}

// ─── Güncelle / Sil ─────────────────────────────────────────────
export type UpdateLedgerInput = Partial<{
  plate: string
  customer_paid: boolean
  guide_paid: boolean
  notes: string | null
  sale_amount: number | string
  guide_commission: number | null
  has_guide: boolean
  payment_method: 'cash' | 'card'
  employee_id: string | null
  entry_time: string
}>

export async function updateLedgerEntry(id: string, patch: UpdateLedgerInput): Promise<boolean> {
  if (!isSupabaseConfigured()) return false
  const supabase = getSupabaseAdmin()
  const { sale_amount: saleRaw, plate: plateRaw, ...rest } = patch
  const fields: UpdateLedgerInput & { employee_name?: string | null } = { ...rest }
  if (plateRaw !== undefined) {
    const plate = normalizePlate(plateRaw)
    if (!plate || !isValidPlate(plate)) return false
    fields.plate = plate
  }
  if (saleRaw !== undefined) {
    const sale = resolveSaleAmountTl(saleRaw)
    if (sale == null || sale < 0) return false
    fields.sale_amount = sale
  }
  if (patch.employee_id !== undefined) {
    fields.employee_name = null
    if (patch.employee_id) {
      const { data } = await supabase.from('employees').select('name').eq('id', patch.employee_id).single()
      if (!data) return false
      fields.employee_name = data.name
    }
  }
  const { error } = await supabase.from('ledger_entries').update(fields).eq('id', id)
  return !error
}

export async function deleteLedgerEntry(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('ledger_entries').delete().eq('id', id)
  return !error
}

// ─── Arşiv özetleri (yıl/ay/gün) ────────────────────────────
export interface PeriodSummary {
  key: string
  label: string
  entryCount: number
  totalSale: number
  cashSale: number
  cardSale: number
  guideTotal: number
  unpaidCustomers: number
  unpaidGuides: number
}

function rangeForYear(year: number): [string, string] {
  return [`${year}-01-01`, `${year}-12-31`]
}
function rangeForMonth(year: number, month: number): [string, string] {
  const last = new Date(year, month, 0).getDate()
  const mm = String(month).padStart(2, '0')
  return [`${year}-${mm}-01`, `${year}-${mm}-${String(last).padStart(2, '0')}`]
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

export async function listArchiveYears(): Promise<PeriodSummary[]> {
  if (!isSupabaseConfigured()) return []
  const supabase = getSupabaseAdmin()

  const { data: firstRow } = await supabase
    .from('ledger_entries')
    .select('entry_date')
    .order('entry_date', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (!firstRow) return []
  const firstYear = Number((firstRow.entry_date as string).slice(0, 4))
  const currentYear = new Date().getFullYear()
  const years: number[] = []
  for (let y = currentYear; y >= firstYear; y--) years.push(y)

  return Promise.all(years.map(async (y) => {
    const [from, to] = rangeForYear(y)
    const data = await periodRows(from, to)
    return buildSummary(String(y), String(y), (data ?? []) as PeriodRow[])
  }))
}

export async function listArchiveMonths(year: number): Promise<PeriodSummary[]> {
  if (!isSupabaseConfigured()) return []

  const summaries: PeriodSummary[] = []
  for (let m = 12; m >= 1; m--) {
    const [from, to] = rangeForMonth(year, m)
    const data = await periodRows(from, to)
    if (!data || data.length === 0) continue
    summaries.push(buildSummary(`${year}-${String(m).padStart(2, '0')}`, `${MONTHS[m - 1]} ${year}`, data as PeriodRow[]))
  }
  return summaries
}

/**
 * Verilen tarih aralığındaki HER GÜN için PeriodSummary döndür.
 * Boş günler de dahil (entryCount = 0 olur). Haftalık görünüm için ideal.
 */
export async function listDaysInRange(from: string, to: string): Promise<PeriodSummary[]> {
  if (!isSupabaseConfigured()) return []

  const rows = await periodRows(from, to)

  type Row = PeriodRow & { entry_date: string }
  const byDate = new Map<string, Row[]>()
  for (const r of (rows ?? []) as Row[]) {
    const arr = byDate.get(r.entry_date) ?? []
    arr.push(r)
    byDate.set(r.entry_date, arr)
  }

  return daysBetween(from, to).map((date) => {
    const rs = byDate.get(date) ?? []
    const dayLabel = new Date(date + 'T12:00:00').toLocaleDateString('tr-TR', {
      weekday: 'long', day: 'numeric', month: 'short',
    })
    return buildSummary(date, dayLabel, rs)
  })
}

export async function listArchiveDays(year: number, month: number): Promise<PeriodSummary[]> {
  if (!isSupabaseConfigured()) return []

  const [from, to] = rangeForMonth(year, month)
  const rows = await periodRows(from, to)

  if (!rows || rows.length === 0) return []

  type Row = PeriodRow & { entry_date: string }
  const byDate = new Map<string, Row[]>()
  for (const r of rows as Row[]) {
    const arr = byDate.get(r.entry_date) ?? []
    arr.push(r)
    byDate.set(r.entry_date, arr)
  }

  return [...byDate.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, rs]) => {
      const dayName = new Date(date + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'short' })
      const label = `${date.slice(8)} ${MONTHS[month - 1]} · ${dayName}`
      return buildSummary(date, label, rs)
    })
}

interface PeriodRow {
  payment_method: string
  sale_amount: number | string
  has_guide: boolean
  guide_commission: number | string | null
  customer_paid: boolean
  guide_paid: boolean
}

function buildSummary(key: string, label: string, rows: PeriodRow[]): PeriodSummary {
  const s: PeriodSummary = {
    key, label,
    entryCount: 0, totalSale: 0, cashSale: 0, cardSale: 0, guideTotal: 0,
    unpaidCustomers: 0, unpaidGuides: 0,
  }
  for (const r of rows) {
    s.entryCount++
    const amt = Number(r.sale_amount ?? 0)
    s.totalSale += amt
    if (r.payment_method === 'cash') s.cashSale += amt
    else if (r.payment_method === 'card') s.cardSale += amt
    if (r.has_guide && r.guide_commission != null) s.guideTotal += Number(r.guide_commission)
    if (!r.customer_paid) s.unpaidCustomers++
    if (r.has_guide && !r.guide_paid) s.unpaidGuides++
  }
  return s
}

// ─── Plakaya göre tüm geçmiş kayıtlar ────────────────────────
export async function getPlateHistory(plate: string, limit = 50): Promise<LedgerEntry[]> {
  if (!isSupabaseConfigured()) return []
  const norm = normalizePlate(plate)
  if (!isValidPlate(norm)) return []
  const supabase = getSupabaseAdmin()
  let q = supabase
    .from('ledger_entries')
    .select('*')
    .order('entry_date', { ascending: false })
    .order('entry_time', { ascending: false })
    .limit(limit)
  if (isUnknownPlate(norm)) {
    q = q.in('plate', ['BILINMEYEN', 'BİLİNMEYEN'])
  } else {
    q = q.eq('plate', norm)
  }
  const { data } = await q
  return (data ?? []) as LedgerEntry[]
}
