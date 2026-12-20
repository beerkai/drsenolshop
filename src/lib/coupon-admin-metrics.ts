// ═══════════════════════════════════════════════════════════════
// Admin kupon metrikleri — geçerli siparişlerden (iptal/iade hariç)
// ═══════════════════════════════════════════════════════════════

import { getBrand, isBrandDbFilterEnabled } from '@/lib/brand'
import { normalizeCouponCode } from '@/lib/coupon-code'
import { getSupabaseAdmin } from '@/lib/supabase'

export type CouponCodeMetrics = {
  usage_count: number
  attributed_revenue: number
}

const VALID_ORDER_STATUSES = new Set(['cancelled', 'refunded'])

export async function fetchCouponOrderMetrics(): Promise<Map<string, CouponCodeMetrics>> {
  const supabase = getSupabaseAdmin()
  let ordersQuery = supabase
    .from('orders')
    .select('coupon_code, total_amount, status')
    .not('coupon_code', 'is', null)
    .limit(50_000)

  if (isBrandDbFilterEnabled()) {
    ordersQuery = ordersQuery.eq('brand', getBrand())
  }

  const { data, error } = await ordersQuery
  if (error) {
    console.error('[coupon-admin-metrics] orders sorgusu:', error.message)
    return new Map()
  }

  const map = new Map<string, CouponCodeMetrics>()
  for (const row of data ?? []) {
    const code = normalizeCouponCode(String(row.coupon_code ?? ''))
    if (!code) continue
    const status = String(row.status ?? '')
    if (VALID_ORDER_STATUSES.has(status)) continue

    const cur = map.get(code) ?? { usage_count: 0, attributed_revenue: 0 }
    cur.usage_count += 1
    const amt = Number(row.total_amount ?? 0)
    if (Number.isFinite(amt)) cur.attributed_revenue += amt
    map.set(code, cur)
  }

  for (const [code, m] of map) {
    map.set(code, {
      usage_count: m.usage_count,
      attributed_revenue: Math.round(m.attributed_revenue * 100) / 100,
    })
  }

  return map
}