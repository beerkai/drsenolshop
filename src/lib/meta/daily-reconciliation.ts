// ═══════════════════════════════════════════════════════════════
// Günlük mutabakat — Europe/Istanbul, sipariş kimliği dışarı çıkmaz
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'
import { dateKeyTR, istanbulDayStartIso, shiftDateKey, todayKeyTR } from '@/lib/datetime'
import { META_AD_UTM_CONTENT_SLUGS } from '@/lib/meta/marketing-attribution'

export interface DailyReconciliationTotals {
  date: string
  timezone: 'Europe/Istanbul'
  orders: {
    /** payment_status=captured, is_test=false, iptal/iade hariç */
    tahsil_edildi: { count: number; total_try: number }
    bekliyor: { count: number; total_try: number }
    iptal: { count: number; total_try: number }
    iade: { count: number; total_try: number }
    paytr_onayli: { count: number; total_try: number }
  }
  meta: {
    purchase_sent: number
    purchase_failed: number
    purchase_skipped: number
    initiate_checkout_sent: number
  }
  /** Pazarlama izinli + onaylı UTM — reklam slug kırılımı */
  ads: Record<
    string,
    {
      tahsil_edildi_count: number
      tahsil_edildi_total_try: number
    }
  >
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}

function toNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : 0
}

export async function buildDailyReconciliation(dateKey = todayKeyTR()): Promise<DailyReconciliationTotals | null> {
  if (!isSupabaseConfigured()) return null
  const db = getSupabaseAdmin()
  const start = istanbulDayStartIso(dateKey)
  const end = istanbulDayStartIso(shiftDateKey(dateKey, 1))

  const { data: orders, error: ordersErr } = await db
    .from('orders')
    .select(
      'total_amount, status, payment_status, payment_method, is_test, marketing_utm_campaign, marketing_utm_content, paid_at, created_at, cancelled_at',
    )
    .gte('created_at', start)
    .lt('created_at', end)
    .eq('is_test', false)

  if (ordersErr) {
    console.error('[dailyReconciliation] orders:', ordersErr.message)
    return null
  }

  const totals: DailyReconciliationTotals = {
    date: dateKey,
    timezone: 'Europe/Istanbul',
    orders: {
      tahsil_edildi: { count: 0, total_try: 0 },
      bekliyor: { count: 0, total_try: 0 },
      iptal: { count: 0, total_try: 0 },
      iade: { count: 0, total_try: 0 },
      paytr_onayli: { count: 0, total_try: 0 },
    },
    meta: {
      purchase_sent: 0,
      purchase_failed: 0,
      purchase_skipped: 0,
      initiate_checkout_sent: 0,
    },
    ads: Object.fromEntries(META_AD_UTM_CONTENT_SLUGS.map((slug) => [slug, { tahsil_edildi_count: 0, tahsil_edildi_total_try: 0 }])),
  }

  for (const row of orders ?? []) {
    const amount = roundMoney(toNumber(row.total_amount))
    const status = String(row.status ?? '')
    const paymentStatus = String(row.payment_status ?? '')

    if (status === 'cancelled') {
      totals.orders.iptal.count++
      totals.orders.iptal.total_try = roundMoney(totals.orders.iptal.total_try + amount)
      continue
    }
    if (status === 'refunded' || paymentStatus === 'refunded') {
      totals.orders.iade.count++
      totals.orders.iade.total_try = roundMoney(totals.orders.iade.total_try + amount)
      continue
    }

    if (paymentStatus === 'captured') {
      totals.orders.tahsil_edildi.count++
      totals.orders.tahsil_edildi.total_try = roundMoney(totals.orders.tahsil_edildi.total_try + amount)
      if (row.payment_method === 'paytr') {
        totals.orders.paytr_onayli.count++
        totals.orders.paytr_onayli.total_try = roundMoney(totals.orders.paytr_onayli.total_try + amount)
      }

      const content = row.marketing_utm_content?.trim().toLowerCase()
      const campaign = row.marketing_utm_campaign?.trim()
      if (campaign && content && content in totals.ads) {
        const bucket = totals.ads[content]!
        bucket.tahsil_edildi_count++
        bucket.tahsil_edildi_total_try = roundMoney(bucket.tahsil_edildi_total_try + amount)
      }
      continue
    }

    if (paymentStatus === 'pending' || paymentStatus === 'authorized') {
      totals.orders.bekliyor.count++
      totals.orders.bekliyor.total_try = roundMoney(totals.orders.bekliyor.total_try + amount)
    }
  }

  const { data: metaRows, error: metaErr } = await db
    .from('meta_capi_events')
    .select('status, sent_at, created_at')
    .gte('created_at', start)
    .lt('created_at', end)

  if (!metaErr) {
    for (const row of metaRows ?? []) {
      const st = String(row.status)
      if (st === 'sent') totals.meta.purchase_sent++
      else if (st === 'failed') totals.meta.purchase_failed++
      else if (st === 'skipped') totals.meta.purchase_skipped++
    }
  }

  const { count: icCount, error: icErr } = await db
    .from('meta_capi_delivery_log')
    .select('id', { count: 'exact', head: true })
    .eq('event_name', 'InitiateCheckout')
    .eq('delivery_status', 'sent')
    .gte('created_at', start)
    .lt('created_at', end)

  if (!icErr && typeof icCount === 'number') {
    totals.meta.initiate_checkout_sent = icCount
  }

  return totals
}

/** Rapor dosyası için kısa özet (kimlik yok). */
export function formatDailyReconciliationText(report: DailyReconciliationTotals): string {
  const lines = [
    `Tarih (TR): ${report.date}`,
    `Tahsil edildi: ${report.orders.tahsil_edildi.count} sipariş, ${report.orders.tahsil_edildi.total_try.toFixed(2)} TL`,
    `Bekliyor: ${report.orders.bekliyor.count} sipariş, ${report.orders.bekliyor.total_try.toFixed(2)} TL`,
    `İptal: ${report.orders.iptal.count} sipariş, ${report.orders.iptal.total_try.toFixed(2)} TL`,
    `İade: ${report.orders.iade.count} sipariş, ${report.orders.iade.total_try.toFixed(2)} TL`,
    `PayTR onaylı (captured): ${report.orders.paytr_onayli.count} sipariş, ${report.orders.paytr_onayli.total_try.toFixed(2)} TL`,
    `Meta Purchase gönderildi/başarısız/atlandı: ${report.meta.purchase_sent}/${report.meta.purchase_failed}/${report.meta.purchase_skipped}`,
    `Meta InitiateCheckout gönderildi: ${report.meta.initiate_checkout_sent}`,
    'Reklam (tahsil edildi):',
  ]
  for (const slug of META_AD_UTM_CONTENT_SLUGS) {
    const a = report.ads[slug]!
    lines.push(`  ${slug}: ${a.tahsil_edildi_count} sipariş, ${a.tahsil_edildi_total_try.toFixed(2)} TL`)
  }
  return lines.join('\n')
}