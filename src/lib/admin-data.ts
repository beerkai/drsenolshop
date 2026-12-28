// ═══════════════════════════════════════════════════════════════
// Admin paneli için veri çekme yardımcıları — Server-only
// ─ service_role ile RLS bypass, tüm siparişleri görebilir
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin } from './supabase'
import { applyBrandFilter, adminOrdersListSelect, type BrandId, isBrandId } from '@/lib/brand'
import type { Order, OrderItem, Product, ProductWithRelations } from '@/types'
import { getProductImage } from '@/types'
import { dateKeyTR, daysBetween, formatTimeTR, istanbulDayStartIso, shiftDateKey, todayKeyTR } from '@/lib/datetime'
import {
  isCancelledOrRefunded,
  isCancelledStatus,
  isTestOrder,
  isValidReportingOrder,
  orderReportingAmount,
  type TestOrderListFilter,
} from '@/lib/order-reporting'

// ─── Günlük sipariş/ciro serisi (sparkline + delta için) ───────
export interface DailySeries {
  date: string        // YYYY-MM-DD
  orders: number
  revenue: number
}

export async function getDailySeries(days: number): Promise<DailySeries[]> {
  const supabase = getSupabaseAdmin()
  const endKey = todayKeyTR()
  const startKey = shiftDateKey(endKey, -(days - 1))
  const dateList = daysBetween(startKey, endKey)

  const { data } = await supabase
    .from('orders')
    .select('total_amount, status, created_at, is_test')
    .gte('created_at', istanbulDayStartIso(startKey))

  const map = new Map<string, { orders: number; revenue: number }>()
  for (const d of dateList) {
    map.set(d, { orders: 0, revenue: 0 })
  }

  for (const row of data ?? []) {
    const k = dateKeyTR(row.created_at)
    const slot = map.get(k)
    if (!slot) continue
    if (isValidReportingOrder(row)) {
      slot.orders += 1
      slot.revenue += orderReportingAmount(row)
    }
  }

  return dateList.map((date) => {
    const v = map.get(date) ?? { orders: 0, revenue: 0 }
    return { date, orders: v.orders, revenue: v.revenue }
  })
}

// ─── Bugünün saat saat sipariş hacmi (0-23) ────────────────────
export async function getHourlyOrdersToday(): Promise<number[]> {
  const supabase = getSupabaseAdmin()

  const { data } = await supabase
    .from('orders')
    .select('created_at, is_test')
    .gte('created_at', istanbulDayStartIso())

  const hours = Array<number>(24).fill(0)
  for (const row of data ?? []) {
    if (isTestOrder(row)) continue
    const h = Number(formatTimeTR(row.created_at).split(':')[0] ?? '0')
    hours[Number.isFinite(h) ? h : 0] += 1
  }
  return hours
}

// ─── Top satılan ürünler ───────────────────────────────────────
export interface TopProductRow {
  product_id: string | null
  product_name: string
  product_slug: string | null
  units: number
  revenue: number
}

export async function getTopProducts(days = 30, limit = 5): Promise<TopProductRow[]> {
  const supabase = getSupabaseAdmin()
  const from = new Date(Date.now() - days * 86400000).toISOString()

  // İlk olarak ilgili sipariş id'lerini çek
  const { data: orderRows } = await supabase
    .from('orders')
    .select('id, status, is_test')
    .gte('created_at', from)

  const orderIds = (orderRows ?? []).filter((o) => isValidReportingOrder(o)).map((o) => o.id)
  if (orderIds.length === 0) return []

  const { data: items } = await supabase
    .from('order_items')
    .select('product_id, product_name, product_slug, quantity, subtotal')
    .in('order_id', orderIds)

  const map = new Map<string, TopProductRow>()
  for (const it of items ?? []) {
    const key = it.product_id ?? it.product_name
    const cur = map.get(key) ?? {
      product_id: it.product_id ?? null,
      product_name: it.product_name,
      product_slug: it.product_slug ?? null,
      units: 0,
      revenue: 0,
    }
    cur.units += Number(it.quantity ?? 0)
    cur.revenue += Number(it.subtotal ?? 0)
    map.set(key, cur)
  }

  return Array.from(map.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
}

// ─── Düşük stok varyantları ────────────────────────────────────
export interface LowStockRow {
  product_id: string
  product_name: string
  product_slug: string
  variant_label: string | null
  stock: number
}

export async function getLowStock(threshold = 5, limit = 10): Promise<LowStockRow[]> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('product_variants')
    .select(`
      id, label, variant_value, stock_quantity, is_active,
      product:products(id, name, slug, is_active)
    `)
    .lte('stock_quantity', threshold)
    .eq('is_active', true)
    .order('stock_quantity', { ascending: true })
    .limit(limit)

  return ((data ?? []) as unknown[])
    .map((row) => {
      const r = row as {
        label: string | null
        variant_value: string | null
        stock_quantity: number | null
        product: { id: string; name: string; slug: string; is_active: boolean } | { id: string; name: string; slug: string; is_active: boolean }[] | null
      }
      const prod = Array.isArray(r.product) ? r.product[0] : r.product
      if (!prod || prod.is_active === false) return null
      return {
        product_id: prod.id,
        product_name: prod.name,
        product_slug: prod.slug,
        variant_label: r.label ?? r.variant_value,
        stock: Number(r.stock_quantity ?? 0),
      } satisfies LowStockRow
    })
    .filter((r): r is LowStockRow => r !== null)
}

// ─── Zenginleştirilmiş Pano İstatistikleri ─────────────────────
export interface DashboardStatsV2 {
  today: { orders: number; revenue: number; sparkline: number[] }
  yesterday: { orders: number; revenue: number }
  last7: { orders: number; revenue: number; sparkline: number[]; deltaPct: number }
  last30: { orders: number; revenue: number; sparkline: number[]; deltaPct: number }
  pending: number
  lowStock: number
}

export async function getDashboardStatsV2(): Promise<DashboardStatsV2> {
  // Son 60 günü tek seferde çek → tüm pencereleri buradan hesapla
  const series60 = await getDailySeries(60)
  const today = series60[series60.length - 1] ?? { orders: 0, revenue: 0, date: '' }
  const yesterday = series60[series60.length - 2] ?? { orders: 0, revenue: 0, date: '' }

  const last7 = series60.slice(-7)
  const prev7 = series60.slice(-14, -7)
  const last7Sum = sumSeries(last7)
  const prev7Sum = sumSeries(prev7)

  const last30 = series60.slice(-30)
  const prev30 = series60.slice(-60, -30)
  const last30Sum = sumSeries(last30)
  const prev30Sum = sumSeries(prev30)

  const supabase = getSupabaseAdmin()
  const [{ count: pendingCount }, { count: lowVariantCount }] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('product_variants').select('id', { count: 'exact', head: true }).lte('stock_quantity', 5).eq('is_active', true),
  ])

  return {
    today: {
      orders: today.orders,
      revenue: today.revenue,
      sparkline: last7.map((d) => d.revenue),
    },
    yesterday: { orders: yesterday.orders, revenue: yesterday.revenue },
    last7: {
      orders: last7Sum.orders,
      revenue: last7Sum.revenue,
      sparkline: last7.map((d) => d.revenue),
      deltaPct: pctChange(prev7Sum.revenue, last7Sum.revenue),
    },
    last30: {
      orders: last30Sum.orders,
      revenue: last30Sum.revenue,
      sparkline: last30.map((d) => d.revenue),
      deltaPct: pctChange(prev30Sum.revenue, last30Sum.revenue),
    },
    pending: pendingCount ?? 0,
    lowStock: lowVariantCount ?? 0,
  }
}

function sumSeries(s: DailySeries[]) {
  return s.reduce(
    (acc, d) => ({ orders: acc.orders + d.orders, revenue: acc.revenue + d.revenue }),
    { orders: 0, revenue: 0 }
  )
}

function pctChange(prev: number, cur: number): number {
  if (prev === 0) return cur > 0 ? 100 : 0
  return ((cur - prev) / prev) * 100
}

// ─── Müşteriler — sipariş email'lerinden türetilir ─────────────
export interface CustomerSummary {
  email: string
  name: string
  phone: string | null
  total_orders: number
  total_revenue: number
  first_order_at: string
  last_order_at: string
}

export async function listCustomers(opts: { limit?: number; offset?: number; search?: string } = {}): Promise<{
  customers: CustomerSummary[]
  total: number
}> {
  const { limit = 50, offset = 0, search } = opts
  const supabase = getSupabaseAdmin()

  let q = supabase
    .from('orders')
    .select('customer_email, customer_name, customer_phone, total_amount, status, created_at, is_test')
    .order('created_at', { ascending: false })

  if (search) {
    q = q.or(`customer_email.ilike.%${search}%,customer_name.ilike.%${search}%`)
  }

  const { data } = await q
  if (!data) return { customers: [], total: 0 }

  // Email bazında grupla
  const map = new Map<string, CustomerSummary>()
  for (const row of data) {
    if (isTestOrder(row)) continue
    const email = row.customer_email
    const cur = map.get(email)
    if (cur) {
      cur.total_orders += 1
      if (!isCancelledOrRefunded(row.status)) {
        cur.total_revenue += Number(row.total_amount ?? 0)
      }
      // En eski tarih
      if (row.created_at < cur.first_order_at) cur.first_order_at = row.created_at
      // En yeni tarih (zaten desc sıralı, ama defansif)
      if (row.created_at > cur.last_order_at) cur.last_order_at = row.created_at
    } else {
      map.set(email, {
        email,
        name: row.customer_name,
        phone: row.customer_phone,
        total_orders: 1,
        total_revenue: !isCancelledOrRefunded(row.status) ? Number(row.total_amount ?? 0) : 0,
        first_order_at: row.created_at,
        last_order_at: row.created_at,
      })
    }
  }

  const all = Array.from(map.values()).sort((a, b) => b.last_order_at.localeCompare(a.last_order_at))
  const total = all.length
  return { customers: all.slice(offset, offset + limit), total }
}

// ─── Düşük stok varyantları (TÜM list, stok sayfası için) ──────
export interface StockRow {
  variant_id: string
  product_id: string
  product_name: string
  product_slug: string
  variant_label: string | null
  stock: number
  is_active: boolean
  low_stock_threshold: number | null
}

export async function listAllStockRows(): Promise<StockRow[]> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('product_variants')
    .select(`
      id, label, variant_value, stock_quantity, is_active,
      product:products(id, name, slug, is_active, low_stock_threshold)
    `)
    .order('stock_quantity', { ascending: true })

  return ((data ?? []) as unknown[])
    .map((row) => {
      const r = row as {
        id: string
        label: string | null
        variant_value: string | null
        stock_quantity: number | null
        is_active: boolean | null
        product:
          | { id: string; name: string; slug: string; is_active: boolean; low_stock_threshold: number | null }
          | { id: string; name: string; slug: string; is_active: boolean; low_stock_threshold: number | null }[]
          | null
      }
      const prod = Array.isArray(r.product) ? r.product[0] : r.product
      if (!prod) return null
      return {
        variant_id: r.id,
        product_id: prod.id,
        product_name: prod.name,
        product_slug: prod.slug,
        variant_label: r.label ?? r.variant_value,
        stock: Number(r.stock_quantity ?? 0),
        is_active: r.is_active !== false,
        low_stock_threshold:
          prod.low_stock_threshold === null || prod.low_stock_threshold === undefined
            ? null
            : Number(prod.low_stock_threshold),
      } satisfies StockRow
    })
    .filter((r): r is StockRow => r !== null)
}

// ─── Analitik için ek metrikler ─────────────────────────────────
export interface AnalyticsSnapshot {
  totalCustomers: number
  totalOrders: number
  totalRevenue: number
  avgOrderValue: number
  paidOrders: number
  cancelledOrders: number
  series30: DailySeries[]
}

// ─── Müşteri Detay ──────────────────────────────────────────────
export interface CustomerDetail {
  email: string
  name: string
  phone: string | null
  total_orders: number
  total_revenue: number
  avg_order_value: number
  first_order_at: string
  last_order_at: string
  addresses: Array<{
    full_name: string
    phone: string
    address_line1: string
    address_line2?: string
    city: string
    district: string
    postal_code?: string
    country?: string
    last_used_at: string
  }>
  orders: Array<{
    id: string
    order_number: string
    status: string
    payment_status: string
    payment_method: string
    total_amount: number
    item_count: number
    created_at: string
  }>
}

export async function getCustomerDetail(email: string): Promise<CustomerDetail | null> {
  const supabase = getSupabaseAdmin()

  const { data: orderRows } = await supabase
    .from('orders')
    .select('id, order_number, status, payment_status, payment_method, total_amount, created_at, customer_name, customer_phone, shipping_address, is_test, order_items(id)')
    .eq('customer_email', email)
    .order('created_at', { ascending: false })

  if (!orderRows || orderRows.length === 0) return null

  type OrderRow = {
    id: string
    order_number: string
    status: string
    payment_status: string
    payment_method: string
    total_amount: number | string
    created_at: string
    customer_name: string
    customer_phone: string | null
    shipping_address: Record<string, string> | null
    order_items: unknown[] | null
  }
  const typed = orderRows as unknown as OrderRow[]

  let totalRevenue = 0
  let countedForAvg = 0
  const addressMap = new Map<string, CustomerDetail['addresses'][number]>()

  const orders: CustomerDetail['orders'] = typed.map((r) => {
    const amt = Number(r.total_amount ?? 0)
    const rowWithTest = r as typeof r & { is_test?: boolean }
    if (!isTestOrder(rowWithTest) && !isCancelledOrRefunded(r.status)) {
      totalRevenue += amt
      countedForAvg++
    }

    if (r.shipping_address) {
      const a = r.shipping_address
      const key = [a.address_line1, a.address_line2, a.district, a.city, a.postal_code].filter(Boolean).join('|').toLowerCase()
      const existing = addressMap.get(key)
      if (!existing || existing.last_used_at < r.created_at) {
        addressMap.set(key, {
          full_name: a.full_name ?? '',
          phone: a.phone ?? '',
          address_line1: a.address_line1 ?? '',
          address_line2: a.address_line2,
          city: a.city ?? '',
          district: a.district ?? '',
          postal_code: a.postal_code,
          country: a.country,
          last_used_at: r.created_at,
        })
      }
    }

    return {
      id: r.id,
      order_number: r.order_number,
      status: r.status,
      payment_status: r.payment_status,
      payment_method: r.payment_method,
      total_amount: amt,
      item_count: Array.isArray(r.order_items) ? r.order_items.length : 0,
      created_at: r.created_at,
    }
  })

  const nonTest = typed.filter((r) => !isTestOrder(r as { is_test?: boolean }))
  const sorted = [...nonTest].sort((a, b) => a.created_at.localeCompare(b.created_at))
  const first = sorted[0]
  const last = typed[0]

  return {
    email,
    name: last.customer_name,
    phone: last.customer_phone,
    total_orders: nonTest.length,
    total_revenue: totalRevenue,
    avg_order_value: countedForAvg > 0 ? totalRevenue / countedForAvg : 0,
    first_order_at: first?.created_at ?? last.created_at,
    last_order_at: last.created_at,
    addresses: Array.from(addressMap.values()).sort((a, b) => b.last_used_at.localeCompare(a.last_used_at)),
    orders,
  }
}

export async function getAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
  const supabase = getSupabaseAdmin()
  const series30 = await getDailySeries(30)

  const { data: orderRows } = await supabase
    .from('orders')
    .select('status, total_amount, customer_email, is_test')
  const orders = orderRows ?? []
  const reporting = orders.filter((o) => !isTestOrder(o))

  const paidOrders = reporting.filter((o) => isValidReportingOrder(o))
  const totalRevenue = paidOrders.reduce((s, o) => s + orderReportingAmount(o), 0)
  const customerEmails = new Set(reporting.map((o) => o.customer_email))

  return {
    totalCustomers: customerEmails.size,
    totalOrders: reporting.length,
    totalRevenue,
    avgOrderValue: paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0,
    paidOrders: paidOrders.length,
    cancelledOrders: reporting.filter((o) => isCancelledStatus(o.status)).length,
    series30,
  }
}

export interface DashboardStats {
  todayOrders: number
  todayRevenue: number
  pendingOrders: number
  totalOrders30d: number
  totalRevenue30d: number
  lowStockProducts: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseAdmin()

  const monthAgo = shiftDateKey(todayKeyTR(), -30)

  // Bugünkü siparişler
  const { data: todayData } = await supabase
    .from('orders')
    .select('total_amount, status, is_test')
    .gte('created_at', istanbulDayStartIso())

  const todayReporting = (todayData ?? []).filter((o) => !isTestOrder(o))
  const todayValid = todayReporting.filter((o) => isValidReportingOrder(o))
  const todayOrders = todayValid.length
  const todayRevenue = todayValid.reduce((sum, o) => sum + orderReportingAmount(o), 0)

  // Pending
  const { count: pendingCount } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending')

  // Son 30 gün
  const { data: monthData } = await supabase
    .from('orders')
    .select('total_amount, status, is_test')
    .gte('created_at', istanbulDayStartIso(monthAgo))

  const monthReporting = (monthData ?? []).filter((o) => !isTestOrder(o))
  const monthValid = monthReporting.filter((o) => isValidReportingOrder(o))
  const totalOrders30d = monthValid.length
  const totalRevenue30d = monthValid.reduce((sum, o) => sum + orderReportingAmount(o), 0)

  // Düşük stok (variant veya product stock_quantity <= 5)
  const { count: lowVariantCount } = await supabase
    .from('product_variants')
    .select('id', { count: 'exact', head: true })
    .lte('stock_quantity', 5)
    .eq('is_active', true)

  return {
    todayOrders,
    todayRevenue,
    pendingOrders: pendingCount ?? 0,
    totalOrders30d,
    totalRevenue30d,
    lowStockProducts: lowVariantCount ?? 0,
  }
}

export interface ListedOrder {
  id: string
  order_number: string
  status: string
  payment_status: string
  payment_method: string
  customer_name: string
  customer_email: string
  total_amount: number
  item_count: number
  created_at: string
  is_test: boolean
  invoice_sent_at: string | null
}

export async function listOrders(opts: {
  status?: string
  search?: string  // order_number / customer_email / customer_phone / customer_name partial match
  brand?: BrandId | null
  testFilter?: TestOrderListFilter
  limit?: number
  offset?: number
} = {}): Promise<{ orders: ListedOrder[]; total: number }> {
  const { status, search, brand: adminBrand, testFilter = 'all', limit = 30, offset = 0 } = opts
  const supabase = getSupabaseAdmin()

  // Arama terimi varsa OR koşulu PostgREST formatında: a.ilike.*x*,b.ilike.*x*
  const buildOr = (q: string) => {
    const e = q.replace(/[%_,]/g, (m) => `\\${m}`)
    return [
      `order_number.ilike.%${e}%`,
      `customer_email.ilike.%${e}%`,
      `customer_phone.ilike.%${e}%`,
      `customer_name.ilike.%${e}%`,
    ].join(',')
  }
  const orFilter = search?.trim() ? buildOr(search.trim()) : null

  let countQuery = supabase.from('orders').select('id', { count: 'exact', head: true })
  countQuery = applyBrandFilter(countQuery, { scope: 'admin', adminBrand: adminBrand ?? null })
  if (status) countQuery = countQuery.eq('status', status)
  if (testFilter === 'real') countQuery = countQuery.eq('is_test', false)
  if (testFilter === 'test') countQuery = countQuery.eq('is_test', true)
  if (orFilter) countQuery = countQuery.or(orFilter)
  const { count } = await countQuery

  let query = supabase
    .from('orders')
    .select(adminOrdersListSelect())
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  query = applyBrandFilter(query, { scope: 'admin', adminBrand: adminBrand ?? null })
  if (status) query = query.eq('status', status)
  if (testFilter === 'real') query = query.eq('is_test', false)
  if (testFilter === 'test') query = query.eq('is_test', true)
  if (orFilter) query = query.or(orFilter)

  const { data, error } = await query
  if (error || !data) {
    return { orders: [], total: 0 }
  }

  const orders: ListedOrder[] = (data as unknown[]).map((row) => {
    const r = row as {
      id: string
      order_number: string
      status: string
      payment_status: string
      payment_method: string
      customer_name: string
      customer_email: string
      total_amount: number | string
      created_at: string
      is_test: boolean | null
      invoice_sent_at: string | null
      order_items: unknown[] | null
    }
    return {
      id: r.id,
      order_number: r.order_number,
      status: r.status,
      payment_status: r.payment_status,
      payment_method: r.payment_method,
      customer_name: r.customer_name,
      customer_email: r.customer_email,
      total_amount: Number(r.total_amount),
      item_count: Array.isArray(r.order_items) ? r.order_items.length : 0,
      created_at: r.created_at,
      is_test: r.is_test === true,
      invoice_sent_at: r.invoice_sent_at ?? null,
    }
  })

  return { orders, total: count ?? 0 }
}

export async function getOrderDetailById(id: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  const supabase = getSupabaseAdmin()
  const { data: order } = await supabase.from('orders').select('*').eq('id', id).maybeSingle()
  if (!order) return null
  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true })
  return { order: order as Order, items: (items ?? []) as OrderItem[] }
}

export interface ListedProduct {
  id: string
  slug: string
  name: string
  category_name: string | null
  category_id: string | null
  image_url: string | null
  base_price: number | null
  stock_quantity: number | null
  variants_count: number
  is_active: boolean
  is_featured: boolean
  tax_rate: number | null
  display_order: number | null
}

export type ProductListStatus = 'all' | 'active' | 'inactive'
export type ProductListSort = 'catalog' | 'name'

export function parseProductListStatus(raw: string | undefined): ProductListStatus {
  const v = raw?.trim().toLowerCase()
  if (v === 'active' || v === 'inactive') return v
  return 'all'
}

export function parseProductListSort(raw: string | undefined): ProductListSort {
  return raw?.trim().toLowerCase() === 'name' ? 'name' : 'catalog'
}

function listedProductImage(row: Pick<Product, 'image_url' | 'images'>): string | null {
  return getProductImage(row as Product)
}

export type VitrinSortMode = 'harvest' | 'featured' | 'catalog'

export { parseTestOrderListFilter, type TestOrderListFilter } from '@/lib/order-reporting'

export function parseAdminBrandFilter(raw: string | undefined): BrandId | null {
  const v = raw?.trim().toLowerCase()
  if (!v || v === 'all') return null
  return isBrandId(v) ? v : null
}

export async function listProductsForVitrin(
  mode: VitrinSortMode,
  opts: { search?: string; limit?: number } = {}
): Promise<{ products: ListedProduct[]; total: number; sortReady: boolean }> {
  const { search, limit = 500 } = opts
  const supabase = getSupabaseAdmin()

  let countQuery = supabase.from('products').select('id', { count: 'exact', head: true })
  if (search) countQuery = countQuery.ilike('name', `%${search}%`)
  const { count } = await countQuery

  const sortColumn =
    mode === 'harvest' ? 'harvest_sort_order' : mode === 'featured' ? 'featured_sort_order' : 'display_order'

  const SELECT = `
      id, slug, name, image_url, images, base_price, stock_quantity, is_active, is_featured, tax_rate, display_order,
      category_id, category:categories(name),
      variants:product_variants(id)
    `

  let q = supabase.from('products').select(SELECT)
  if (search) q = q.ilike('name', `%${search}%`)
  q = q.order(sortColumn, { ascending: true, nullsFirst: false }).order('name')
  const { data, error } = await q.limit(limit)

  if (error) {
    const missing =
      /harvest_sort_order|featured_sort_order|display_order/i.test(error.message) ||
      error.code === '42703' ||
      error.code === 'PGRST204'
    if (missing) {
      const fallback = await supabase
        .from('products')
        .select(SELECT.replace(/display_order,?\s*/g, ''))
        .order('name')
        .limit(limit)
      return mapListedProducts(fallback.data, count ?? 0, false)
    }
    console.error('[listProductsForVitrin] hata:', error.message)
    return { products: [], total: 0, sortReady: false }
  }

  return mapListedProducts(data, count ?? 0, true)
}

function mapListedProducts(
  data: unknown[] | null,
  total: number,
  sortReady: boolean
): { products: ListedProduct[]; total: number; sortReady: boolean } {
  if (!data) return { products: [], total: 0, sortReady: false }
  const products: ListedProduct[] = (data as unknown[]).map((row) => {
    const r = row as {
      id: string
      slug: string
      name: string
      image_url: string | null
      images: string[] | null
      base_price: number | string | null
      stock_quantity: number | null
      is_active: boolean | null
      is_featured: boolean | null
      tax_rate: number | string | null
      display_order?: number | null
      category_id: string | null
      category: { name: string } | { name: string }[] | null
      variants: unknown[] | null
    }
    const cat = Array.isArray(r.category) ? r.category[0] : r.category
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      category_name: cat?.name ?? null,
      category_id: r.category_id ?? null,
      image_url: listedProductImage(r),
      base_price: r.base_price !== null ? Number(r.base_price) : null,
      stock_quantity: r.stock_quantity,
      variants_count: Array.isArray(r.variants) ? r.variants.length : 0,
      is_active: r.is_active !== false,
      is_featured: r.is_featured === true,
      tax_rate: r.tax_rate !== null ? Number(r.tax_rate) : null,
      display_order: r.display_order ?? null,
    }
  })
  return { products, total, sortReady }
}

export async function listProducts(
  opts: {
    search?: string
    limit?: number
    offset?: number
    orderBy?: 'name' | 'display_order'
    status?: ProductListStatus
    categoryId?: string
  } = {}
): Promise<{ products: ListedProduct[]; total: number; ordered: boolean }> {
  const { search, limit = 50, offset = 0, orderBy = 'name', status = 'all', categoryId } = opts
  const supabase = getSupabaseAdmin()

  function applyListFilters<Q extends { ilike: (col: string, pat: string) => Q; eq: (col: string, val: unknown) => Q }>(
    q: Q
  ): Q {
    let next = q
    if (search) next = next.ilike('name', `%${search}%`)
    if (status === 'active') next = next.eq('is_active', true)
    if (status === 'inactive') next = next.eq('is_active', false)
    if (categoryId) next = next.eq('category_id', categoryId)
    return next
  }

  let countQuery = supabase.from('products').select('id', { count: 'exact', head: true })
  countQuery = applyListFilters(countQuery)
  const { count } = await countQuery

  const SELECT_WITH_ORDER = `
      id, slug, name, image_url, images, base_price, stock_quantity, is_active, is_featured, tax_rate, display_order,
      category_id, category:categories(name),
      variants:product_variants(id)
    `
  const SELECT_FALLBACK = `
      id, slug, name, image_url, images, base_price, stock_quantity, is_active, is_featured, tax_rate,
      category_id, category:categories(name),
      variants:product_variants(id)
    `

  async function run(withOrderColumn: boolean) {
    let q = supabase.from('products').select(withOrderColumn ? SELECT_WITH_ORDER : SELECT_FALLBACK)
    q = applyListFilters(q)
    if (withOrderColumn && orderBy === 'display_order') {
      q = q.order('display_order', { ascending: true, nullsFirst: false }).order('name')
    } else {
      q = q.order('name')
    }
    return q.range(offset, offset + limit - 1)
  }

  // display_order kolonu 0018 migration'ı ile gelir; yoksa ada göre listelenir
  let ordered = true
  const first = await run(true)
  let data = first.data
  const error = first.error
  if (error) {
    const missingColumn =
      /display_order/i.test(error.message) ||
      error.code === '42703' ||
      error.code === 'PGRST204'
    console.error('[listProducts] sorgu hatası, fallback:', error.message)
    ordered = !missingColumn
    ;({ data } = await run(false))
  }

  if (!data) return { products: [], total: 0, ordered }

  const products: ListedProduct[] = (data as unknown[]).map((row) => {
    const r = row as {
      id: string
      slug: string
      name: string
      image_url: string | null
      images: string[] | null
      base_price: number | string | null
      stock_quantity: number | null
      is_active: boolean | null
      is_featured: boolean | null
      tax_rate: number | string | null
      display_order?: number | null
      category_id: string | null
      category: { name: string } | { name: string }[] | null
      variants: unknown[] | null
    }
    const cat = Array.isArray(r.category) ? r.category[0] : r.category
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      category_name: cat?.name ?? null,
      category_id: r.category_id ?? null,
      image_url: listedProductImage(r),
      base_price: r.base_price !== null ? Number(r.base_price) : null,
      stock_quantity: r.stock_quantity,
      variants_count: Array.isArray(r.variants) ? r.variants.length : 0,
      is_active: r.is_active !== false,
      is_featured: r.is_featured === true,
      tax_rate: r.tax_rate !== null ? Number(r.tax_rate) : null,
      display_order: r.display_order ?? null,
    }
  })

  return { products, total: count ?? 0, ordered }
}

export async function getProductDetailById(id: string): Promise<ProductWithRelations | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('products')
    .select(`*, variants:product_variants(*), category:categories(*)`)
    .eq('id', id)
    .maybeSingle()
  if (!data) return null
  return data as ProductWithRelations
}

// ───────────────────────────────────────────────────────────────
// KATEGORİLER (admin — pasifler dahil, ürün sayılarıyla)
// ───────────────────────────────────────────────────────────────

export interface AdminCategory {
  id: string
  slug: string
  name: string
  description: string | null
  parent_id: string | null
  display_order: number | null
  image_url: string | null
  is_active: boolean
  meta_title: string | null
  meta_description: string | null
  product_count: number
}

export async function listCategoriesAdmin(): Promise<AdminCategory[]> {
  const supabase = getSupabaseAdmin()

  const [{ data: cats, error }, { data: prods }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true }),
    supabase.from('products').select('category_id'),
  ])

  if (error) {
    console.error('[listCategoriesAdmin] hata:', error.message)
    return []
  }

  // Kategori başına ürün sayısı — tek sorguyla toplanır
  const counts = new Map<string, number>()
  for (const row of (prods ?? []) as { category_id: string | null }[]) {
    if (!row.category_id) continue
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1)
  }

  return ((cats ?? []) as Record<string, unknown>[]).map((c) => ({
    id: c.id as string,
    slug: c.slug as string,
    name: c.name as string,
    description: (c.description as string | null) ?? null,
    parent_id: (c.parent_id as string | null) ?? null,
    display_order: (c.display_order as number | null) ?? null,
    image_url: (c.image_url as string | null) ?? null,
    is_active: c.is_active !== false,
    meta_title: (c.meta_title as string | null) ?? null,
    meta_description: (c.meta_description as string | null) ?? null,
    product_count: counts.get(c.id as string) ?? 0,
  }))
}
