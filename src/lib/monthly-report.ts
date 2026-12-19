// ═══════════════════════════════════════════════════════════════
// Takvim ayı raporu — Europe/Istanbul, test siparişleri hariç
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin } from '@/lib/supabase'
import { applyBrandFilter, type BrandId } from '@/lib/brand'
import { dateKeyTR, istanbulMonthRange } from '@/lib/datetime'
import {
  isCancelledStatus,
  isRefundedStatus,
  isTestOrder,
  isValidReportingOrder,
  orderReportingAmount,
} from '@/lib/order-reporting'
import type { TopProductRow } from '@/lib/admin-data'

type OrderRow = {
  id: string
  status: string
  total_amount: number | string | null
  payment_method: string
  created_at: string
  is_test: boolean | null
}

export interface MonthlyPaymentBreakdown {
  payment_method: string
  order_count: number
  revenue: number
}

export interface MonthlyDailyRow {
  date: string
  order_count: number
  revenue: number
}

export interface MonthlyReportSnapshot {
  year: number
  month: number
  monthLabel: string
  brand: BrandId | null
  excludedTestOrderCount: number
  validOrderCount: number
  validRevenue: number
  avgOrderValue: number
  cancelledCount: number
  cancelledAmount: number
  refundedCount: number
  refundedAmount: number
  daily: MonthlyDailyRow[]
  byPaymentMethod: MonthlyPaymentBreakdown[]
  topProducts: TopProductRow[]
}

export async function getMonthlyReport(opts: {
  year: number
  month: number
  brand?: BrandId | null
}): Promise<MonthlyReportSnapshot> {
  const { year, month, brand = null } = opts
  const range = istanbulMonthRange(year, month)
  const supabase = getSupabaseAdmin()

  let q = supabase
    .from('orders')
    .select('id, status, total_amount, payment_method, created_at, is_test')
    .gte('created_at', range.startIso)
    .lt('created_at', range.endExclusiveIso)

  q = applyBrandFilter(q, { scope: 'admin', adminBrand: brand })

  const { data, error } = await q
  if (error) {
    console.error('[getMonthlyReport] sorgu hatası:', error.message)
  }

  const orders = (data ?? []) as OrderRow[]
  const excludedTestOrderCount = orders.filter((o) => isTestOrder(o)).length
  const nonTest = orders.filter((o) => !isTestOrder(o))

  const dailyMap = new Map<string, { order_count: number; revenue: number }>()
  for (const d of range.dayKeys) {
    dailyMap.set(d, { order_count: 0, revenue: 0 })
  }

  let validOrderCount = 0
  let validRevenue = 0
  let cancelledCount = 0
  let cancelledAmount = 0
  let refundedCount = 0
  let refundedAmount = 0

  const payMap = new Map<string, { order_count: number; revenue: number }>()
  const validOrderIds: string[] = []

  for (const o of nonTest) {
    const amt = orderReportingAmount(o)
    const day = dateKeyTR(o.created_at)
    const slot = dailyMap.get(day)
    if (slot && isValidReportingOrder(o)) {
      slot.order_count += 1
      slot.revenue += amt
    }

    if (isValidReportingOrder(o)) {
      validOrderCount += 1
      validRevenue += amt
      validOrderIds.push(o.id)
      const pay = payMap.get(o.payment_method) ?? { order_count: 0, revenue: 0 }
      pay.order_count += 1
      pay.revenue += amt
      payMap.set(o.payment_method, pay)
    } else if (isCancelledStatus(o.status)) {
      cancelledCount += 1
      cancelledAmount += amt
    } else if (isRefundedStatus(o.status)) {
      refundedCount += 1
      refundedAmount += amt
    }
  }

  const topProducts = await loadTopProductsForOrders(validOrderIds)

  const daily: MonthlyDailyRow[] = range.dayKeys.map((date) => {
    const v = dailyMap.get(date) ?? { order_count: 0, revenue: 0 }
    return { date, order_count: v.order_count, revenue: v.revenue }
  })

  const byPaymentMethod = Array.from(payMap.entries())
    .map(([payment_method, v]) => ({
      payment_method,
      order_count: v.order_count,
      revenue: v.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  return {
    year,
    month,
    monthLabel: range.label,
    brand,
    excludedTestOrderCount,
    validOrderCount,
    validRevenue,
    avgOrderValue: validOrderCount > 0 ? validRevenue / validOrderCount : 0,
    cancelledCount,
    cancelledAmount,
    refundedCount,
    refundedAmount,
    daily,
    byPaymentMethod,
    topProducts,
  }
}

async function loadTopProductsForOrders(orderIds: string[], limit = 15): Promise<TopProductRow[]> {
  if (orderIds.length === 0) return []
  const supabase = getSupabaseAdmin()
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

const PAYMENT_METHOD_TR: Record<string, string> = {
  bank_transfer: 'Havale / EFT',
  paytr: 'Kart (PayTR)',
  iyzico: 'Kart (iyzico)',
  stripe: 'Kart (Stripe)',
  cash_on_delivery: 'Kapıda ödeme',
}

export function paymentMethodLabelTr(method: string): string {
  return PAYMENT_METHOD_TR[method] ?? method
}

export function monthlyReportToCsv(report: MonthlyReportSnapshot): string {
  const lines: string[] = []
  const brandLabel =
    report.brand === 'drsenol'
      ? 'Dr. Şenol'
      : report.brand === 'goldylium'
        ? 'Goldylium'
        : 'Tümü'

  lines.push(`Ay,${report.year}-${String(report.month).padStart(2, '0')}`)
  lines.push(`Marka,${brandLabel}`)
  lines.push(`Test siparişi hariç tutulan,${report.excludedTestOrderCount}`)
  lines.push(`Geçerli sipariş,${report.validOrderCount}`)
  lines.push(`Geçerli ciro,${report.validRevenue.toFixed(2)}`)
  lines.push(`Ortalama sepet,${report.avgOrderValue.toFixed(2)}`)
  lines.push(`İptal adet,${report.cancelledCount}`)
  lines.push(`İptal tutar,${report.cancelledAmount.toFixed(2)}`)
  lines.push(`İade adet,${report.refundedCount}`)
  lines.push(`İade tutar,${report.refundedAmount.toFixed(2)}`)
  lines.push('')
  lines.push('Gün,Sipariş,Ciro')
  for (const d of report.daily) {
    lines.push(`${d.date},${d.order_count},${d.revenue.toFixed(2)}`)
  }
  lines.push('')
  lines.push('Ödeme yöntemi,Sipariş,Ciro')
  for (const p of report.byPaymentMethod) {
    lines.push(`${paymentMethodLabelTr(p.payment_method)},${p.order_count},${p.revenue.toFixed(2)}`)
  }
  lines.push('')
  lines.push('Ürün,Adet,Ciro')
  for (const p of report.topProducts) {
    const name = p.product_name.replace(/"/g, '""')
    lines.push(`"${name}",${p.units},${p.revenue.toFixed(2)}`)
  }
  return lines.join('\n') + '\n'
}