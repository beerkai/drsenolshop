// ═══════════════════════════════════════════════════════════════
// Telegram Bot API — yeni sipariş bildirimi + komut yanıtları
// ─ Server-only. TELEGRAM_BOT_TOKEN ve TELEGRAM_CHAT_ID env'de.
// ─ Env yoksa sessiz başarısızlık (no-op) — bildirim olmazsa
//   sipariş akışı kırılmasın.
// ═══════════════════════════════════════════════════════════════

import type { Order, OrderItem } from '@/types'

import type { OrderStatus, PaymentMethod } from '@/types'
import { getAdminUrl } from '@/lib/site-url'
import { formatOrderTelegramNotice, type OrderNoticeKind } from '@/lib/telegram-notices'

interface TelegramSendResult {
  ok: boolean
  description?: string
  messageId?: number
}

export interface InlineButton {
  text: string
  callback_data?: string
  url?: string
}

export type InlineKeyboard = InlineButton[][]

function getConfig() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chatId) return null
  return { token, chatId }
}

export function isTelegramConfigured(): boolean {
  return getConfig() !== null
}

/**
 * TELEGRAM_CHAT_ID + TELEGRAM_ADMIN_IDS'i birleştirip tekilleştirir.
 * Bildirim/duyuru gönderilecek tüm yetkili chat ID'lerini döner.
 */
export function getBroadcastChatIds(): string[] {
  const ids = new Set<string>()
  const primary = process.env.TELEGRAM_CHAT_ID?.trim()
  if (primary) ids.add(primary)
  const extra = process.env.TELEGRAM_ADMIN_IDS?.trim()
  if (extra) {
    extra.split(',').forEach((s) => {
      const v = s.trim()
      if (v) ids.add(v)
    })
  }
  return Array.from(ids)
}

/**
 * Aynı mesajı tüm yetkili chat ID'lere paralel gönderir.
 * Bir alıcıda hata olsa diğerleri devam eder (allSettled).
 */
export async function broadcastTelegramMessage(
  text: string,
  opts: { parseMode?: 'Markdown' | 'HTML'; replyMarkup?: { inline_keyboard: InlineKeyboard } } = {}
): Promise<{ ok: boolean; sent: number; failed: number }> {
  const ids = getBroadcastChatIds()
  if (ids.length === 0) {
    console.warn('[telegram broadcast] hiç chat ID yapılandırılmamış')
    return { ok: false, sent: 0, failed: 0 }
  }

  const results = await Promise.allSettled(
    ids.map((chatId) => sendTelegramMessage(text, { ...opts, chatId }))
  )

  let sent = 0
  let failed = 0
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.ok) sent++
    else failed++
  }

  return { ok: sent > 0, sent, failed }
}

/** Düşük seviye sendMessage — Markdown V2 safe escape ile */
export async function sendTelegramMessage(
  text: string,
  opts: { chatId?: string; parseMode?: 'Markdown' | 'HTML'; replyMarkup?: { inline_keyboard: InlineKeyboard } } = {}
): Promise<TelegramSendResult> {
  const cfg = getConfig()
  if (!cfg) {
    console.warn('[telegram] config eksik, mesaj atılmadı')
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN/CHAT_ID eksik' }
  }

  const chatId = opts.chatId ?? cfg.chatId

  try {
    const res = await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: opts.parseMode ?? 'HTML',
        disable_web_page_preview: true,
        ...(opts.replyMarkup ? { reply_markup: opts.replyMarkup } : {}),
      }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      console.error('[telegram] gönderim hatası:', data)
      return { ok: false, description: data?.description ?? 'Telegram API hatası' }
    }
    return { ok: true, messageId: data?.result?.message_id }
  } catch (err) {
    console.error('[telegram] network hatası:', err)
    return { ok: false, description: 'Ağ hatası' }
  }
}

/** HTML escape — Telegram parse_mode=HTML için */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

const ORDER_STATUS_TR: Record<OrderStatus, string> = {
  pending: 'Bekliyor',
  paid: 'Ödendi',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal',
  refunded: 'İade',
}

const PAYMENT_METHOD_TR: Record<PaymentMethod, string> = {
  bank_transfer: 'Havale',
  paytr: 'Kart',
  iyzico: 'Kart',
  stripe: 'Kart',
  cash_on_delivery: 'Kapıda ödeme',
}

const PAYMENT_STATUS_TR: Record<string, string> = {
  pending: 'Bekliyor',
  authorized: 'Onay bekliyor',
  captured: 'Alındı',
  failed: 'Başarısız',
  refunded: 'İade',
}

export function orderStatusLabel(status: string | null | undefined): string {
  if (!status) return '—'
  return ORDER_STATUS_TR[status as OrderStatus] ?? status
}

export function paymentMethodLabel(method: string | null | undefined): string {
  if (!method) return '—'
  return PAYMENT_METHOD_TR[method as PaymentMethod] ?? method
}

export function paymentStatusLabel(status: string | null | undefined): string {
  if (!status) return '—'
  return PAYMENT_STATUS_TR[status] ?? status
}

export function orderAdminUrl(orderNumber: string): string {
  return `${getAdminUrl()}/admin/siparisler/${encodeURIComponent(orderNumber)}`
}

/** Sipariş mesajının altına kapanabilir iş butonları */
export function orderActionKeyboard(order: Pick<Order, 'id' | 'order_number' | 'status' | 'payment_method' | 'payment_status'>): InlineKeyboard {
  const rows: InlineKeyboard = []
  const canConfirm =
    order.payment_method === 'bank_transfer' &&
    order.payment_status !== 'captured' &&
    order.status === 'pending'
  if (canConfirm) {
    rows.push([{ text: 'Ödemeyi onayla', callback_data: `ord:pay:${order.id}` }])
  }
  if (order.status === 'paid' || order.status === 'preparing') {
    rows.push([{ text: 'Kargoya ver', callback_data: `ord:ship:${order.id}` }])
  }
  rows.push([{ text: 'Panelde aç', url: orderAdminUrl(order.order_number) }])
  return rows
}

/**
 * Sipariş / ödeme bildirimi. Metin Variant A; "Panelde aç" inline butonda kalır.
 * Telefon ve e-posta yok — ayrıntı /durum veya panelde.
 */
export async function notifyOrderNotice(
  kind: OrderNoticeKind,
  order: Order,
  items: OrderItem[] = [],
  extra?: { failureReason?: string | null },
): Promise<void> {
  if (!isTelegramConfigured()) return
  await broadcastTelegramMessage(
    formatOrderTelegramNotice(kind, order, { items, failureReason: extra?.failureReason }),
    { replyMarkup: { inline_keyboard: orderActionKeyboard(order) } },
  )
}

/** Yeni sipariş — ödeme bekleniyor (havale veya henüz kapanmamış kart). */
export async function notifyNewOrder(order: Order, items: OrderItem[]): Promise<void> {
  await notifyOrderNotice('pending', order, items)
}

export async function answerCallbackQuery(callbackId: string, text?: string, alert = false): Promise<void> {
  const cfg = getConfig()
  if (!cfg) return
  try {
    await fetch(`https://api.telegram.org/bot${cfg.token}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: callbackId, text, show_alert: alert && Boolean(text) }),
    })
  } catch (err) {
    console.error('[telegram] callback yanıtı atılamadı:', err)
  }
}

/** Eski mesajdaki butonları günceller. Metin aynı kalır. */
export async function editTelegramReplyMarkup(
  chatId: string,
  messageId: number,
  replyMarkup: { inline_keyboard: InlineKeyboard }
): Promise<void> {
  const cfg = getConfig()
  if (!cfg) return
  try {
    const res = await fetch(`https://api.telegram.org/bot${cfg.token}/editMessageReplyMarkup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        reply_markup: replyMarkup,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      console.error('[telegram] buton güncelleme hatası:', data)
    }
  } catch (err) {
    console.error('[telegram] buton güncelleme ağı:', err)
  }
}

let commandsPromise: Promise<void> | null = null

/** Bot menüsünü bir kez yazar. Webhook her soğuk başlangıçta çağırır. */
export function ensureTelegramCommands(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  if (!token) return Promise.resolve()
  if (!commandsPromise) {
    commandsPromise = registerTelegramCommands(token).catch((err) => {
      commandsPromise = null
      console.error('[telegram] komut menüsü:', err instanceof Error ? err.message : err)
    })
  }
  return commandsPromise
}

async function registerTelegramCommands(token: string): Promise<void> {
  const commands = [
    { command: 'yeni', description: 'Bugünün son siparişleri' },
    { command: 'durum', description: 'Sipariş detayı' },
    { command: 'stok', description: 'Ürün stok durumu' },
    { command: 'ozet', description: 'Bugünkü ciro özeti' },
    { command: 'defter', description: 'Bugünkü saha defteri' },
    { command: 'hafta', description: 'Haftalık defter özeti' },
    { command: 'satis', description: 'Deftere satış kaydı' },
    { command: 'yardim', description: 'Komut listesi' },
  ]
  const res = await fetch(`https://api.telegram.org/bot${token}/setMyCommands`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commands }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.ok) {
    throw new Error(data?.description ?? 'setMyCommands başarısız')
  }
}

export async function editTelegramMessage(
  chatId: string,
  messageId: number,
  text: string,
  replyMarkup?: { inline_keyboard: InlineKeyboard }
): Promise<void> {
  const cfg = getConfig()
  if (!cfg) return
  try {
    const res = await fetch(`https://api.telegram.org/bot${cfg.token}/editMessageText`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      console.error('[telegram] mesaj düzenleme hatası:', data)
    }
  } catch (err) {
    console.error('[telegram] mesaj düzenleme ağı:', err)
  }
}
