// ═══════════════════════════════════════════════════════════════
// Defter raporları — özet, kırılım ve günlük detay (salt okuma)
// Europe/Istanbul takvim günü; e-ticaret yalnızca günlük raporda
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from './supabase'
import {
  currentMonthYearTR,
  istanbulDayStartIso,
  istanbulMonthRange,
  shiftDateKey,
  todayKeyTR,
} from './datetime'
import type { LedgerEntry } from './ledger'
import { formatPlateForDisplay } from './ledger-input'
import { applyBrandFilter } from './brand'
import {
  isValidReportingOrder,
  orderReportingAmount,
} from './order-reporting'
import { paymentMethodLabelTr } from './monthly-report'

export type LedgerReportMode = 'live' | 'today' | 'range' | 'month'

export interface LedgerReportSummary {
  entryCount: number
  totalSale: number
  cashSale: number
  cardSale: number
  guideCommissionTotal: number
  netToUs: number
  receivable: number
  payable: number
  guidedSale: number
  unguidedSale: number
  guidedCount: number
  unguidedCount: number
}

export interface PaymentBreakdownRow {
  method: 'cash' | 'card'
  label: string
  count: number
  totalSale: number
}

export interface GuideCompareRow {
  kind: 'guided' | 'unguided'
  label: string
  count: number
  totalSale: number
  guideCommission: number
  netToUs: number
}

export interface NamedBreakdownRow {
  key: string
  label: string
  count: number
  totalSale: number
  guideCommission: number
  netToUs: number
}

export interface DailyTrendRow {
  date: string
  entryCount: number
  totalSale: number
  guideCommission: number
  netToUs: number
}

export interface EcommerceOrderItemRow {
  product_name: string
  quantity: number
}

export interface EcommerceOrderRow {
  order_number: string
  created_at: string
  customer_name: string
  total_amount: number
  payment_method: string
  payment_label: string
  status: string
  item_count: number
  items: EcommerceOrderItemRow[]
}

/** Günlük rapor tablosu / yazdırma için tek satır metin */
export function formatEcommerceItemsList(items: EcommerceOrderItemRow[]): string {
  if (!items.length) return '—'
  return items
    .map((i) => {
      const name = i.product_name?.trim() || 'Ürün'
      const q = Number.isFinite(i.quantity) && i.quantity > 0 ? i.quantity : 1
      return `${name} ×${q}`
    })
    .join(' · ')
}

export interface EcommerceDayDetail {
  orderCount: number
  totalRevenue: number
  orders: EcommerceOrderRow[]
}

export interface LedgerDailyDetail {
  /** Seçilen takvim günü YYYY-MM-DD */
  date: string
  dateLabel: string
  /** Gerçek bugünden farklıysa raporda belirtilir */
  isHistoricalDailyReport: boolean
  entries: LedgerEntry[]
  plates: NamedBreakdownRow[]
  ecommerce: EcommerceDayDetail | null
}

export interface LedgerReportSnapshot {
  ok: true
  mode: LedgerReportMode
  title: string
  subtitle: string
  from: string
  to: string
  generatedAt: string
  fingerprint: string
  summary: LedgerReportSummary
  dailyTrend: DailyTrendRow[]
  paymentBreakdown: PaymentBreakdownRow[]
  guideCompare: GuideCompareRow[]
  byEmployee: NamedBreakdownRow[]
  byPlateTop: NamedBreakdownRow[]
  daily: LedgerDailyDetail | null
}

type ReportRow = Pick<
  LedgerEntry,
  | 'id'
  | 'entry_date'
  | 'entry_time'
  | 'plate'
  | 'employee_name'
  | 'payment_method'
  | 'sale_amount'
  | 'has_guide'
  | 'guide_commission'
  | 'customer_paid'
  | 'guide_paid'
  | 'notes'
  | 'employee_id'
  | 'created_at'
  | 'updated_at'
>

const REPORT_SELECT =
  'id, entry_date, entry_time, plate, employee_name, employee_id, payment_method, sale_amount, has_guide, guide_commission, customer_paid, guide_paid, notes, created_at, updated_at'

export function ledgerReportModeLabel(mode: LedgerReportMode): string {
  switch (mode) {
    case 'live':
      return 'Canlı'
    case 'today':
      return 'Günlük rapor'
    case 'range':
      return 'Tarih aralığı'
    case 'month':
      return 'Bu ay'
    default:
      return mode
  }
}

export function shouldPollLedgerReport(opts: {
  mode: LedgerReportMode
  from: string
  to: string
}): boolean {
  const today = todayKeyTR()
  if (opts.mode === 'live' || opts.mode === 'today') {
    return opts.from === today && opts.to === today
  }
  if (opts.mode === 'month') {
    const { year, month } = currentMonthYearTR()
    const range = istanbulMonthRange(year, month)
    return opts.from === range.dayKeys[0] && opts.to === range.dayKeys[range.dayKeys.length - 1]
  }
  return opts.from <= today && today <= opts.to
}

export function parseLedgerReportParams(searchParams: URLSearchParams): {
  mode: LedgerReportMode
  from: string
  to: string
  date: string
  year: number
  month: number
} | { error: string } {
  const modeRaw = (searchParams.get('mode') ?? 'live').trim().toLowerCase()
  const mode: LedgerReportMode =
    modeRaw === 'today' || modeRaw === 'range' || modeRaw === 'month' || modeRaw === 'live'
      ? modeRaw
      : 'live'

  const today = todayKeyTR()

  if (mode === 'live') {
    return { mode, from: today, to: today, date: today, year: 0, month: 0 }
  }

  if (mode === 'today') {
    const date = (searchParams.get('date') ?? today).trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Geçersiz tarih.' }
    return { mode, from: date, to: date, date, year: 0, month: 0 }
  }

  if (mode === 'month') {
    const cur = currentMonthYearTR()
    const year = Number(searchParams.get('year') ?? cur.year)
    const month = Number(searchParams.get('month') ?? cur.month)
    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
      return { error: 'Geçersiz ay.' }
    }
    const range = istanbulMonthRange(year, month)
    const last = range.dayKeys[range.dayKeys.length - 1] ?? range.dayKeys[0]
    return { mode, from: range.dayKeys[0], to: last, date: today, year, month }
  }

  const from = (searchParams.get('from') ?? today).trim()
  const to = (searchParams.get('to') ?? today).trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return { error: 'Geçersiz tarih aralığı.' }
  }
  if (from > to) return { error: 'Başlangıç tarihi bitişten sonra olamaz.' }
  return { mode, from, to, date: from, year: 0, month: 0 }
}

export async function buildLedgerReport(parsed: {
  mode: LedgerReportMode
  from: string
  to: string
  date: string
  year: number
  month: number
}): Promise<LedgerReportSnapshot | { ok: false; message: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase yapılandırılmamış.' }
  }

  const rows = await fetchReportRows(parsed.from, parsed.to)
  const summary = summarizeRows(rows)
  const dailyTrend = buildDailyTrend(rows, parsed.from, parsed.to)
  const paymentBreakdown = buildPaymentBreakdown(rows)
  const guideCompare = buildGuideCompare(rows)
  const byEmployee = buildNamedBreakdown(rows, (r) => r.employee_name?.trim() || '— Atanmamış —')
  const byPlateTop = buildNamedBreakdown(rows, (r) => formatPlateForDisplay(r.plate)).slice(0, 15)

  const today = todayKeyTR()
  let daily: LedgerDailyDetail | null = null
  if (parsed.mode === 'today' || parsed.mode === 'live') {
    const day = parsed.mode === 'today' ? parsed.date : parsed.from
    const dayRows = rows.filter((r) => r.entry_date === day)
    daily = await buildDailyDetail(day, dayRows, { includeEcommerce: parsed.mode === 'today' })
  }

  const { title, subtitle } = reportTitles(parsed)
  const fingerprint = computeFingerprint(rows)

  return {
    ok: true,
    mode: parsed.mode,
    title,
    subtitle,
    from: parsed.from,
    to: parsed.to,
    generatedAt: new Date().toISOString(),
    fingerprint,
    summary,
    dailyTrend,
    paymentBreakdown,
    guideCompare,
    byEmployee,
    byPlateTop,
    daily,
  }
}

async function fetchReportRows(from: string, to: string): Promise<ReportRow[]> {
  const rows: ReportRow[] = []
  for (;;) {
    const { data, error, count } = await getSupabaseAdmin()
      .from('ledger_entries')
      .select(REPORT_SELECT, { count: 'exact' })
      .gte('entry_date', from)
      .lte('entry_date', to)
      .order('entry_date', { ascending: true })
      .order('entry_time', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true })
      .range(rows.length, rows.length + 999)
    if (error || count === null) throw new Error('Defter raporu okunamadı.')
    rows.push(...((data ?? []) as ReportRow[]))
    if (rows.length === count) return rows
    if (!data?.length || rows.length > count) throw new Error('Defter değişti. Tekrar deneyin.')
  }
}

function computeFingerprint(rows: ReportRow[]): string {
  let maxUpdated = ''
  for (const r of rows) {
    const u = r.updated_at ?? r.created_at ?? ''
    if (u > maxUpdated) maxUpdated = u
  }
  return `${rows.length}:${maxUpdated}`
}

function reportTitles(parsed: {
  mode: LedgerReportMode
  from: string
  to: string
  date: string
  year: number
  month: number
}): { title: string; subtitle: string } {
  const today = todayKeyTR()
  switch (parsed.mode) {
    case 'live':
      return {
        title: 'Canlı · Bugün',
        subtitle: 'Bugünün canlı dökümü — plaka detayı dahil, e-ticaret yok',
      }
    case 'today': {
      const human = formatDayLabel(parsed.date)
      const hist = parsed.date !== today
      return {
        title: hist ? `Günlük rapor · ${human}` : 'Günlük rapor · Bugün',
        subtitle: hist
          ? 'Geçmiş tarih için günlük rapor — seçilen günün tam dökümü (e-ticaret detayı dahil)'
          : 'Bugünün tam dökümü — plaka detayları ve e-ticaret (varsa)',
      }
    }
    case 'month': {
      const range = istanbulMonthRange(parsed.year, parsed.month)
      return {
        title: `Bu ay · ${range.label}`,
        subtitle: 'Takvim ayı özeti — e-ticaret detayı yok',
      }
    }
    default:
      return {
        title: 'Tarih aralığı',
        subtitle: `${formatDayLabel(parsed.from)} – ${formatDayLabel(parsed.to)} · e-ticaret detayı yok`,
      }
  }
}

function formatDayLabel(dateKey: string): string {
  return new Date(dateKey + 'T12:00:00').toLocaleDateString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function summarizeRows(rows: ReportRow[]): LedgerReportSummary {
  const s: LedgerReportSummary = {
    entryCount: 0,
    totalSale: 0,
    cashSale: 0,
    cardSale: 0,
    guideCommissionTotal: 0,
    netToUs: 0,
    receivable: 0,
    payable: 0,
    guidedSale: 0,
    unguidedSale: 0,
    guidedCount: 0,
    unguidedCount: 0,
  }
  for (const r of rows) {
    s.entryCount++
    const amt = Number(r.sale_amount ?? 0)
    s.totalSale += amt
    if (r.payment_method === 'cash') s.cashSale += amt
    else if (r.payment_method === 'card') s.cardSale += amt

    const comm = r.has_guide && r.guide_commission != null ? Number(r.guide_commission) : 0
    s.guideCommissionTotal += comm

    if (!r.customer_paid) s.receivable += amt
    if (r.has_guide && !r.guide_paid) s.payable += comm

    if (r.has_guide) {
      s.guidedCount++
      s.guidedSale += amt
    } else {
      s.unguidedCount++
      s.unguidedSale += amt
    }
  }
  s.netToUs = s.totalSale - s.guideCommissionTotal
  return s
}

function buildDailyTrend(rows: ReportRow[], from: string, to: string): DailyTrendRow[] {
  const byDate = new Map<string, ReportRow[]>()
  for (const r of rows) {
    const arr = byDate.get(r.entry_date) ?? []
    arr.push(r)
    byDate.set(r.entry_date, arr)
  }
  const out: DailyTrendRow[] = []
  let cur = from
  let safety = 400
  while (cur <= to && safety-- > 0) {
    const rs = byDate.get(cur) ?? []
    const sum = summarizeRows(rs)
    out.push({
      date: cur,
      entryCount: sum.entryCount,
      totalSale: sum.totalSale,
      guideCommission: sum.guideCommissionTotal,
      netToUs: sum.netToUs,
    })
    cur = shiftDateKey(cur, 1)
  }
  return out
}

function buildPaymentBreakdown(rows: ReportRow[]): PaymentBreakdownRow[] {
  const cash = rows.filter((r) => r.payment_method === 'cash')
  const card = rows.filter((r) => r.payment_method === 'card')
  const out: PaymentBreakdownRow[] = [
    {
      method: 'cash',
      label: 'Nakit',
      count: cash.length,
      totalSale: cash.reduce((a, r) => a + Number(r.sale_amount ?? 0), 0),
    },
    {
      method: 'card',
      label: 'Kart',
      count: card.length,
      totalSale: card.reduce((a, r) => a + Number(r.sale_amount ?? 0), 0),
    },
  ]
  return out.filter((r) => r.count > 0 || rows.length === 0)
}

function buildGuideCompare(rows: ReportRow[]): GuideCompareRow[] {
  const guided = rows.filter((r) => r.has_guide)
  const unguided = rows.filter((r) => !r.has_guide)
  const guidedSum = summarizeRows(guided)
  const unguidedSum = summarizeRows(unguided)
  return [
    {
      kind: 'guided',
      label: 'Rehberli',
      count: guidedSum.entryCount,
      totalSale: guidedSum.totalSale,
      guideCommission: guidedSum.guideCommissionTotal,
      netToUs: guidedSum.netToUs,
    },
    {
      kind: 'unguided',
      label: 'Rehbersiz',
      count: unguidedSum.entryCount,
      totalSale: unguidedSum.totalSale,
      guideCommission: 0,
      netToUs: unguidedSum.totalSale,
    },
  ]
}

function buildNamedBreakdown(
  rows: ReportRow[],
  keyFn: (r: ReportRow) => string,
): NamedBreakdownRow[] {
  const map = new Map<string, ReportRow[]>()
  for (const r of rows) {
    const key = keyFn(r)
    const arr = map.get(key) ?? []
    arr.push(r)
    map.set(key, arr)
  }
  return [...map.entries()]
    .map(([key, rs]) => {
      const sum = summarizeRows(rs)
      return {
        key,
        label: key,
        count: sum.entryCount,
        totalSale: sum.totalSale,
        guideCommission: sum.guideCommissionTotal,
        netToUs: sum.netToUs,
      }
    })
    .sort((a, b) => b.totalSale - a.totalSale || b.count - a.count)
}

async function buildDailyDetail(
  date: string,
  dayRows: ReportRow[],
  opts?: { includeEcommerce?: boolean },
): Promise<LedgerDailyDetail> {
  const plates = buildNamedBreakdown(dayRows, (r) => formatPlateForDisplay(r.plate))
  const entries = dayRows as LedgerEntry[]
  const ecommerce = opts?.includeEcommerce === false ? null : await fetchEcommerceForDay(date)
  const today = todayKeyTR()
  return {
    date,
    dateLabel: formatDayLabel(date),
    isHistoricalDailyReport: date !== today,
    entries,
    plates,
    ecommerce,
  }
}

async function fetchEcommerceForDay(date: string): Promise<EcommerceDayDetail | null> {
  const startIso = istanbulDayStartIso(date)
  const endExclusiveIso = istanbulDayStartIso(shiftDateKey(date, 1))

  let q = getSupabaseAdmin()
    .from('orders')
    .select('order_number, created_at, customer_name, total_amount, payment_method, status, is_test, id')
    .gte('created_at', startIso)
    .lt('created_at', endExclusiveIso)
    .order('created_at', { ascending: true })

  q = applyBrandFilter(q, { scope: 'admin', adminBrand: 'drsenol' })

  const { data, error } = await q
  if (error) {
    console.error('[ledger-report] e-ticaret sorgusu:', error.message)
    return null
  }

  type OrderMini = {
    order_number: string
    created_at: string
    customer_name: string
    total_amount: number | string | null
    payment_method: string
    status: string
    is_test: boolean | null
    id: string
  }

  const orders = ((data ?? []) as OrderMini[]).filter((o) => isValidReportingOrder(o))
  if (orders.length === 0) return null

  const ids = orders.map((o) => o.id)
  const itemsByOrder = new Map<string, EcommerceOrderItemRow[]>()
  if (ids.length > 0) {
    const { data: items } = await getSupabaseAdmin()
      .from('order_items')
      .select('order_id, quantity, product_name')
      .in('order_id', ids)
      .order('created_at', { ascending: true })
    for (const it of items ?? []) {
      const row = it as { order_id: string; quantity: number | string | null; product_name: string | null }
      const oid = row.order_id
      const qtyRaw = Number(row.quantity ?? 1)
      const quantity = Number.isFinite(qtyRaw) && qtyRaw > 0 ? qtyRaw : 1
      const list = itemsByOrder.get(oid) ?? []
      list.push({
        product_name: row.product_name?.trim() || 'Ürün',
        quantity,
      })
      itemsByOrder.set(oid, list)
    }
  }

  const rows: EcommerceOrderRow[] = orders.map((o) => {
    const items = itemsByOrder.get(o.id) ?? []
    const item_count = items.reduce((a, i) => a + i.quantity, 0)
    return {
      order_number: o.order_number,
      created_at: o.created_at,
      customer_name: o.customer_name,
      total_amount: orderReportingAmount(o),
      payment_method: o.payment_method,
      payment_label: paymentMethodLabelTr(o.payment_method),
      status: o.status,
      item_count,
      items,
    }
  })

  const totalRevenue = rows.reduce((a, r) => a + r.total_amount, 0)
  return { orderCount: rows.length, totalRevenue, orders: rows }
}

/** Saf fonksiyonlar — test */
export const __ledgerReportTest = {
  summarizeRows,
  buildPaymentBreakdown,
  buildGuideCompare,
  shouldPollLedgerReport,
  parseLedgerReportParams,
  formatEcommerceItemsList,
}