// ═══════════════════════════════════════════════════════════════
// Admin pano — Sepet Özeti widget verisi (service_role)
// ═══════════════════════════════════════════════════════════════

import { istanbulDayStartIso, shiftDateKey, todayKeyTR } from '@/lib/datetime'
import { getSupabaseAdmin } from '@/lib/supabase'
import {
  aggregateLast7DayCarts,
  countCartSessions,
  countTodayOrders,
  type VisitDailyRow,
} from '@/lib/widget-stats'

const TR_WEEKDAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] as const

function tableMissing(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  const message = error.message ?? ''
  return error.code === '42P01'
    || error.code === 'PGRST205'
    || /does not exist|schema cache|relation/i.test(message)
}

export interface CartSummaryDayBar {
  dateKey: string
  label: string
  count: number
}

export interface TopCartProductRow {
  product_title: string
  product_slug: string | null
  add_count: number
}

export interface CartSummaryWidgetData {
  ready: boolean
  todayCarts: number
  weekCarts: number
  todayVisitors: number
  todayOrders: number
  conversionPct: number | null
  dayBars: CartSummaryDayBar[]
  topProducts: TopCartProductRow[]
}

export function weekdayShortTr(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00`)
  return TR_WEEKDAY_SHORT[d.getDay()] ?? '—'
}

export function conversionFromCounts(orders: number, carts: number, visitors: number): number | null {
  const denom = carts > 0 ? carts : visitors
  if (denom <= 0) return null
  return Math.round((orders / denom) * 1000) / 10
}

function emptyData(): CartSummaryWidgetData {
  const todayKey = todayKeyTR()
  const keys = Array.from({ length: 7 }, (_, i) => shiftDateKey(todayKey, i - 6))
  return {
    ready: false,
    todayCarts: 0,
    weekCarts: 0,
    todayVisitors: 0,
    todayOrders: 0,
    conversionPct: null,
    dayBars: keys.map((dateKey) => ({ dateKey, label: weekdayShortTr(dateKey), count: 0 })),
    topProducts: [],
  }
}

export async function getCartSummaryWidgetData(): Promise<CartSummaryWidgetData> {
  const base = emptyData()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) return base

  const todayKey = todayKeyTR()
  const weekStart = shiftDateKey(todayKey, -6)

  try {
    const supabase = getSupabaseAdmin()

    const [todayVisitsRes, weekVisitsRes, ordersRes, topRes] = await Promise.all([
      supabase
        .from('site_visit_daily')
        .select('visit_date, hours_mask, cart_added')
        .eq('visit_date', todayKey),
      supabase
        .from('site_visit_daily')
        .select('visit_date, hours_mask, cart_added')
        .gte('visit_date', weekStart)
        .lte('visit_date', todayKey),
      supabase
        .from('orders')
        .select('created_at, status, is_test')
        .gte('created_at', istanbulDayStartIso(todayKey)),
      supabase
        .from('cart_add_events')
        .select('product_title, product_slug, quantity, created_at')
        .gte('created_at', istanbulDayStartIso(weekStart))
        .order('created_at', { ascending: false })
        .limit(500),
    ])

    if (tableMissing(todayVisitsRes.error) || tableMissing(weekVisitsRes.error)) {
      return base
    }

    const todayRows = (todayVisitsRes.data ?? []) as VisitDailyRow[]
    const weekRows = (weekVisitsRes.error ? [] : (weekVisitsRes.data ?? [])) as VisitDailyRow[]

    const todayCarts = countCartSessions(todayRows)
    const weekCarts = countCartSessions(weekRows)
    const todayVisitors = todayRows.length
    const todayOrders = ordersRes.error
      ? 0
      : countTodayOrders(ordersRes.data ?? [], todayKey)

    const cartCounts = aggregateLast7DayCarts(weekRows, todayKey)
    const keys = Array.from({ length: 7 }, (_, i) => shiftDateKey(todayKey, i - 6))
    const dayBars: CartSummaryDayBar[] = keys.map((dateKey, i) => ({
      dateKey,
      label: weekdayShortTr(dateKey),
      count: cartCounts[i] ?? 0,
    }))

    let topProducts: TopCartProductRow[] = []
    if (!topRes.error && !tableMissing(topRes.error)) {
      const tallies = new Map<string, TopCartProductRow>()
      for (const row of topRes.data ?? []) {
        const title = typeof row.product_title === 'string' ? row.product_title.trim() : ''
        if (!title) continue
        const slug = typeof row.product_slug === 'string' ? row.product_slug : null
        const keyId = `${row.product_slug ?? ''}:${title}`
        const qty = Math.max(1, Number(row.quantity) || 1)
        const existing = tallies.get(keyId)
        if (existing) {
          existing.add_count += qty
        } else {
          tallies.set(keyId, {
            product_title: title,
            product_slug: slug,
            add_count: qty,
          })
        }
      }
      topProducts = [...tallies.values()]
        .sort((a, b) => b.add_count - a.add_count)
        .slice(0, 5)
    }

    return {
      ready: true,
      todayCarts,
      weekCarts,
      todayVisitors,
      todayOrders,
      conversionPct: conversionFromCounts(todayOrders, todayCarts, todayVisitors),
      dayBars,
      topProducts,
    }
  } catch (err) {
    console.error('[getCartSummaryWidgetData] hata:', err instanceof Error ? err.message : err)
    return base
  }
}

/** Sepete ekleme olayı — tablo yoksa sessizce yutulur */
export async function insertCartAddEvent(payload: {
  product_id: string | null
  product_slug: string | null
  product_title: string
  quantity: number
}): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) return

  const title = payload.product_title.trim().slice(0, 240)
  if (!title) return

  const quantity = Math.min(999, Math.max(1, Math.floor(payload.quantity) || 1))
  const product_id = payload.product_id?.trim().slice(0, 64) || null
  const product_slug = payload.product_slug?.trim().slice(0, 120) || null

  try {
    const supabase = getSupabaseAdmin()
    const { error } = await supabase.from('cart_add_events').insert({
      product_id,
      product_slug,
      product_title: title,
      quantity,
    })
    if (error && !tableMissing(error)) {
      console.error('[insertCartAddEvent] hata:', error.message)
    }
  } catch (err) {
    console.error('[insertCartAddEvent] hata:', err instanceof Error ? err.message : err)
  }
}