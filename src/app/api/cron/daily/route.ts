// ═══════════════════════════════════════════════════════════════
// Günlük tek iş — Workers ücretsiz planda hesap başına 5 cron
// kotası başka projelerle paylaşılır. Düşük stok + ödeme hatırlatması
// + Meta Purchase yeniden denemesi aynı tetikte çalışır
// (07:00 UTC / 10:00 İstanbul).
// Eski /api/cron/low-stock ve /api/cron/order-reminders elle durur.
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { GET as lowStock } from '../low-stock/route'
import { GET as orderReminders } from '../order-reminders/route'
import { retryPendingMetaPurchases } from '@/lib/meta/purchase'
import { buildDailyReconciliation, formatDailyReconciliationText } from '@/lib/meta/daily-reconciliation'
import { todayKeyTR } from '@/lib/datetime'
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import type { Order, OrderItem } from '@/types'

export const dynamic = 'force-dynamic'

async function loadOrderForMeta(orderId: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = getSupabaseAdmin()
  const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle()
  if (!order) return null
  const { data: items } = await supabase.from('order_items').select('*').eq('order_id', orderId)
  return { order: order as Order, items: (items ?? []) as OrderItem[] }
}

async function metaPurchaseRetry() {
  try {
    return { ok: true, ...(await retryPendingMetaPurchases(loadOrderForMeta)) }
  } catch (err) {
    console.error('[cron/daily] meta purchase retry hata:', (err as Error).message)
    return { ok: false }
  }
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (secret) {
    const auth = request.headers.get('authorization') ?? ''
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
    }
  }

  const [stockRes, reminderRes, metaPurchases, reconciliation] = await Promise.all([
    lowStock(request),
    orderReminders(request),
    metaPurchaseRetry(),
    buildDailyReconciliation(todayKeyTR()),
  ])
  const stock = await stockRes.json().catch(() => ({ ok: false }))
  const reminders = await reminderRes.json().catch(() => ({ ok: false }))

  const ok = stockRes.ok && reminderRes.ok
  return NextResponse.json(
    {
      ok,
      lowStock: stock,
      orderReminders: reminders,
      metaPurchases,
      metaReconciliation: reconciliation
        ? { summary: formatDailyReconciliationText(reconciliation), totals: reconciliation }
        : null,
    },
    { status: ok ? 200 : 500 },
  )
}
