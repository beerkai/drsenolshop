// ═══════════════════════════════════════════════════════════════
// Purchase → Meta Conversions API (yalnız SUNUCU)
// ─ Tek kaynak: hash'i doğrulanmış PayTR bildirimiyle "captured" olan sipariş.
//   Dönüş URL'si (/odeme/basarili) hiçbir olay üretmez.
// ─ İzin: sipariş anında geçerli pazarlama izni kaydı varsa eşleştirme
//   verisi (IP, tarayıcı, _fbp/_fbc) saklanır; ödeme anında izin YENİDEN
//   doğrulanır. Doğrulanamazsa gönderilmez.
// ─ event_id = sipariş UUID'sinden türetilmiş sabit özet (sipariş numarası
//   erişim anahtarı olduğu için kullanılmaz). Yeniden denemede aynı kimlik.
// ─ value: siparişin tahsil edilen tutarı (orders.total_amount, TL) —
//   KDV dahil, kargo dahil, kampanya ve kupon indirimi düşülmüş;
//   PayTR taksit/vade farkı hariç. Kuruş dönüşümü yapılmaz.
// ─ Hiçbir hata sipariş/ödeme akışına taşınmaz.
// ═══════════════════════════════════════════════════════════════

import { createHash } from 'node:crypto'
import type { Order, OrderItem } from '@/types'
import { readConsentFromCookieHeader, hasMarketingConsent } from '@/lib/consent'
import {
  CONSENT_RECORD_RETENTION_MS,
  verifyMarketingConsent,
  supabaseConsentRecordStore,
  type ConsentRecordStore,
} from '@/lib/consent-records'
import { getCapiConfig, type CapiConfigResult } from '@/lib/meta/config'
import { buildCapiUserData, sendCapiEvents, type CapiServerEvent, type CapiSendResult } from '@/lib/meta/capi'
import { buildMetaCustomData, META_CURRENCY, toMetaMoney } from '@/lib/meta/events'
import {
  supabaseMetaPurchaseStore,
  type MetaPurchaseStore,
  type PurchaseEventRow,
} from '@/lib/meta/purchase-store'
import { getSiteUrl } from '@/lib/site-url'
import { isOrderPaymentCaptured } from '@/lib/order-payment-success'
import { logMetaCapiDelivery } from '@/lib/meta/delivery-log'

export const META_PURCHASE_MAX_ATTEMPTS = 5
const CLAIM_STALE_MS = 2 * 60 * 1000
const RETRY_WINDOW_MS = 6 * 24 * 60 * 60 * 1000
const AWAITING_PAYMENT_TTL_MS = 7 * 24 * 60 * 60 * 1000
/** Olay kaydı (kişisel veri içermez; match_data çoktan silinmiş) — 25 ay */
export const META_EVENT_RETENTION_MS = 25 * 30 * 24 * 60 * 60 * 1000
const IN_PROCESS_BACKOFF_MS = [400, 1500]

export interface MetaPurchaseDeps {
  store: MetaPurchaseStore
  consentStore: ConsentRecordStore
  config: () => CapiConfigResult
  send: typeof sendCapiEvents
  now: () => number
  sleep: (ms: number) => Promise<void>
}

function defaultDeps(): MetaPurchaseDeps {
  return {
    store: supabaseMetaPurchaseStore(),
    consentStore: supabaseConsentRecordStore(),
    config: getCapiConfig,
    send: sendCapiEvents,
    now: () => Date.now(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  }
}

function withDeps(partial?: Partial<MetaPurchaseDeps>): MetaPurchaseDeps {
  return { ...defaultDeps(), ...partial }
}

export function purchaseEventIdForOrder(orderId: string): string {
  const digest = createHash('sha256').update(`drsenol:purchase:${orderId}`).digest('hex').slice(0, 40)
  return `purchase-${digest}`
}

export function purchaseEventSourceUrl(): string {
  return `${getSiteUrl()}/odeme`
}

export type AttributionResult =
  | { recorded: true }
  | { recorded: false; reason: string }

/**
 * Sipariş oluşturulurken (PayTR) çağrılır. Geçerli pazarlama izni yoksa
 * hiçbir şey saklanmaz.
 */
export async function recordPurchaseAttribution(
  input: {
    order: Pick<Order, 'id' | 'payment_method'>
    cookieHeader: string | null
    ip: string | null
    userAgent: string | null
  },
  partialDeps?: Partial<MetaPurchaseDeps>,
): Promise<AttributionResult> {
  const deps = withDeps(partialDeps)
  if (input.order.payment_method !== 'paytr') return { recorded: false, reason: 'not_card_payment' }
  const cfg = deps.config()
  if (!cfg.ok) return { recorded: false, reason: `capi_${cfg.reason}` }

  const consent = readConsentFromCookieHeader(input.cookieHeader)
  if (!hasMarketingConsent(consent) || !consent?.subjectId) return { recorded: false, reason: 'no_marketing_consent' }
  const verified = await verifyMarketingConsent(consent.subjectId, deps.consentStore)
  if (!verified.ok) return { recorded: false, reason: `consent_${verified.reason}` }

  const matchData = buildCapiUserData({
    ip: input.ip,
    userAgent: input.userAgent,
    cookieHeader: input.cookieHeader,
  })
  const res = await deps.store.insertAttribution({
    event_id: purchaseEventIdForOrder(input.order.id),
    order_id: input.order.id,
    consent_subject_id: verified.subjectId,
    match_data: matchData,
  })
  if (res === 'unavailable') return { recorded: false, reason: 'store_unavailable' }
  return { recorded: true }
}

export type PurchaseOutcome =
  | { status: 'sent'; eventId: string }
  | { status: 'duplicate'; eventId: string }
  | { status: 'in_progress'; eventId: string }
  | { status: 'failed'; eventId: string; error: string; final: boolean }
  | { status: 'skipped'; reason: string; eventId?: string }

function buildPurchaseEvent(
  order: Pick<Order, 'id' | 'total_amount' | 'paid_at'>,
  items: Pick<OrderItem, 'product_id' | 'variant_id' | 'quantity' | 'unit_price'>[],
  row: PurchaseEventRow,
  nowMs: number,
): CapiServerEvent | null {
  const value = toMetaMoney(order.total_amount)
  if (value <= 0) return null
  const custom = buildMetaCustomData(
    items
      .filter((item) => item.product_id || item.variant_id)
      .map((item) => ({
        productId: item.product_id ?? item.variant_id ?? '',
        variantId: item.variant_id,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unit_price),
      })),
    { value, includeNumItems: true },
  )
  if (!custom) return null
  const paidMs = order.paid_at ? Date.parse(order.paid_at) : NaN
  const eventMs = Number.isFinite(paidMs) && paidMs <= nowMs ? paidMs : nowMs
  return {
    event_name: 'Purchase',
    event_time: Math.floor(eventMs / 1000),
    event_id: row.event_id,
    action_source: 'website',
    event_source_url: purchaseEventSourceUrl(),
    user_data: { ...(row.match_data ?? {}) },
    custom_data: custom,
  }
}

/**
 * Doğrulanmış ödeme sonrası çağrılır (PayTR bildirimi, yinelenen bildirim,
 * cron yeniden denemesi). İdempotent.
 */
export async function processPaidOrderPurchase(
  input: {
    order: Pick<Order, 'id' | 'payment_status' | 'total_amount' | 'paid_at'> & { is_test?: boolean | null }
    items: Pick<OrderItem, 'product_id' | 'variant_id' | 'quantity' | 'unit_price'>[]
    /** PayTR bildirimindeki total_amount (kuruş, hash kapsamında) */
    callbackTotalAmountKurus?: string | null
    testModePayment?: boolean
  },
  partialDeps?: Partial<MetaPurchaseDeps>,
): Promise<PurchaseOutcome> {
  const deps = withDeps(partialDeps)
  const cfg = deps.config()
  if (!cfg.ok) return { status: 'skipped', reason: `capi_${cfg.reason}` }
  const { order } = input
  if (!isOrderPaymentCaptured(order.payment_status)) return { status: 'skipped', reason: 'not_captured' }

  const fakeSale = Boolean(order.is_test) || Boolean(input.testModePayment)
  if (fakeSale && !cfg.config.usingMockEndpoint && !cfg.config.testEventCode) {
    return { status: 'skipped', reason: 'test_payment' }
  }

  const eventId = purchaseEventIdForOrder(order.id)
  const existing = await deps.store.get(eventId)
  if (existing === 'unavailable') return { status: 'skipped', reason: 'store_unavailable', eventId }
  if (!existing) return { status: 'skipped', reason: 'no_consent_at_order', eventId }
  if (existing.status === 'sent') return { status: 'duplicate', eventId }
  if (existing.status === 'skipped') return { status: 'skipped', reason: 'already_skipped', eventId }
  if (existing.attempts >= META_PURCHASE_MAX_ATTEMPTS) {
    return { status: 'failed', eventId, error: 'deneme sınırı', final: true }
  }

  const nowMs = deps.now()
  const claimed = await deps.store.claim(
    existing,
    new Date(nowMs - CLAIM_STALE_MS).toISOString(),
    new Date(nowMs).toISOString(),
  )
  if (claimed === 'unavailable') return { status: 'skipped', reason: 'store_unavailable', eventId }
  if (!claimed) return { status: 'in_progress', eventId }

  const consent = await verifyMarketingConsent(claimed.consent_subject_id, deps.consentStore)
  if (!consent.ok) {
    await deps.store.finish(eventId, {
      status: 'skipped',
      skip_reason: `consent_${consent.reason}`,
      wipeMatchData: true,
    })
    return { status: 'skipped', reason: `consent_${consent.reason}`, eventId }
  }

  const value = toMetaMoney(order.total_amount)
  const paidKurus = Number(input.callbackTotalAmountKurus)
  if (input.callbackTotalAmountKurus != null && (!Number.isFinite(paidKurus) || paidKurus / 100 + 0.01 < value)) {
    await deps.store.finish(eventId, { status: 'skipped', skip_reason: 'amount_mismatch', wipeMatchData: true })
    console.error('[metaPurchase] tahsil edilen tutar sipariş tutarından düşük; gönderilmedi')
    return { status: 'skipped', reason: 'amount_mismatch', eventId }
  }

  const event = buildPurchaseEvent(order, input.items, claimed, nowMs)
  if (!event) {
    await deps.store.finish(eventId, { status: 'skipped', skip_reason: 'empty_order', wipeMatchData: true })
    return { status: 'skipped', reason: 'empty_order', eventId }
  }

  let result: CapiSendResult = await deps.send(cfg.config, [event])
  for (let i = 0; !result.ok && result.retryable && i < IN_PROCESS_BACKOFF_MS.length; i++) {
    await deps.sleep(IN_PROCESS_BACKOFF_MS[i]!)
    result = await deps.send(cfg.config, [event])
  }

  if (result.ok) {
    await deps.store.finish(eventId, {
      status: 'sent',
      sent_at: new Date(deps.now()).toISOString(),
      value,
      currency: META_CURRENCY,
      last_error: null,
      meta_http_status: 200,
      meta_events_received: result.eventsReceived,
      wipeMatchData: true,
    })
    void logMetaCapiDelivery({
      event_name: 'Purchase',
      event_id: eventId,
      delivery_status: 'sent',
      http_status: 200,
      events_received: result.eventsReceived,
      attempt_count: claimed.attempts,
    })
    return { status: 'sent', eventId }
  }

  const final = !result.retryable || claimed.attempts >= META_PURCHASE_MAX_ATTEMPTS
  await deps.store.finish(eventId, {
    status: 'failed',
    last_error: result.error,
    meta_http_status: result.status ?? null,
    meta_events_received: null,
    wipeMatchData: final,
  })
  void logMetaCapiDelivery({
    event_name: 'Purchase',
    event_id: eventId,
    delivery_status: 'failed',
    http_status: result.status ?? null,
    events_received: 0,
    error_category: result.error,
    attempt_count: claimed.attempts,
  })
  console.error('[metaPurchase] gönderilemedi:', result.error)
  return { status: 'failed', eventId, error: result.error, final }
}

/** Ödeme bildirimi içinden: asla throw etmez, asla beklenmez. */
export async function processPaidOrderPurchaseSafely(
  input: Parameters<typeof processPaidOrderPurchase>[0],
): Promise<PurchaseOutcome> {
  try {
    return await processPaidOrderPurchase(input)
  } catch (err) {
    console.error('[metaPurchase] beklenmeyen hata:', (err as Error).message)
    return { status: 'skipped', reason: 'unexpected_error' }
  }
}

export async function recordPurchaseAttributionSafely(
  input: Parameters<typeof recordPurchaseAttribution>[0],
): Promise<AttributionResult> {
  try {
    return await recordPurchaseAttribution(input)
  } catch (err) {
    console.error('[metaAttribution] beklenmeyen hata:', (err as Error).message)
    return { recorded: false, reason: 'unexpected_error' }
  }
}

/**
 * Günlük cron: başarısız/takılı Purchase satırlarını yeniden dener,
 * ödenmeyen siparişlerin eşleştirme verisini siler.
 */
export async function retryPendingMetaPurchases(
  loadOrder: (orderId: string) => Promise<{ order: Order; items: OrderItem[] } | null>,
  partialDeps?: Partial<MetaPurchaseDeps>,
): Promise<{ retried: number; sent: number; expired: number; purged: number }> {
  const deps = withDeps(partialDeps)
  const nowMs = deps.now()
  // Saklama temizliği ölçüm kapalıyken de çalışır.
  const purged =
    (await deps.store.purgeBefore(new Date(nowMs - META_EVENT_RETENTION_MS).toISOString())) +
    (await deps.consentStore.purgeBefore(new Date(nowMs - CONSENT_RECORD_RETENTION_MS).toISOString()))
  const expired = await deps.store.expireAwaiting(new Date(nowMs - AWAITING_PAYMENT_TTL_MS).toISOString())
  if (!deps.config().ok) return { retried: 0, sent: 0, expired, purged }
  const rows = await deps.store.listRetryable(
    new Date(nowMs - RETRY_WINDOW_MS).toISOString(),
    new Date(nowMs - CLAIM_STALE_MS).toISOString(),
    META_PURCHASE_MAX_ATTEMPTS,
    100,
  )
  let sent = 0
  for (const row of rows) {
    if (!row.order_id) continue
    const lookup = await loadOrder(row.order_id)
    if (!lookup) continue
    const outcome = await processPaidOrderPurchase({ order: lookup.order, items: lookup.items }, deps)
    if (outcome.status === 'sent') sent++
  }
  return { retried: rows.length, sent, expired, purged }
}
