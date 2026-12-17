// ═══════════════════════════════════════════════════════════════
// Telegram sipariş bildirimleri — Variant A
// ─ Kilit ekranında tutar (veya kargoda sipariş no) ilk satırda.
// ─ parse_mode=HTML: müşteri, ürün, sebep ve takip kaçışlanır.
// ─ Marka etiketi metne konmaz; DS- / GL- sipariş no markayı taşır.
// ═══════════════════════════════════════════════════════════════

import { formatPrice } from '@/lib/format'

export type OrderNoticeKind = 'paid' | 'pending' | 'failed' | 'cancelled' | 'refunded' | 'shipped'

export interface NoticeOrder {
  order_number: string
  customer_name: string
  total_amount: number | string | null
  shipping_address?: unknown
  tracking_number?: string | null
}

export interface NoticeItem {
  product_name: string
  quantity: number | string
  variant_label?: string | null
}

const NOTICE_EMOJI: Record<Exclude<OrderNoticeKind, 'shipped'>, string> = {
  paid: '✅',
  pending: '⏳',
  failed: '❌',
  cancelled: '🚫',
  refunded: '↩️',
}

const FAILURE_REASON_MAX = 80

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function money(amount: number | string | null | undefined): string {
  const n = typeof amount === 'number' ? amount : Number(amount)
  return formatPrice(Number.isFinite(n) ? n : 0)
}

function deliveryPlace(address: unknown): string {
  if (!address || typeof address !== 'object') return ''
  const row = address as Record<string, unknown>
  const district = typeof row.district === 'string' ? row.district.trim() : ''
  const city = typeof row.city === 'string' ? row.city.trim() : ''
  return [district, city].filter(Boolean).join(', ')
}

function formatQty(quantity: number | string): string {
  const n = typeof quantity === 'number' ? quantity : Number(quantity)
  if (!Number.isFinite(n)) return '0'
  if (Number.isInteger(n)) return String(n)
  return String(Math.round(n * 100) / 100)
}

function itemLine(item: NoticeItem): string {
  const name = item.product_name?.trim() || 'Ürün'
  const variant = item.variant_label?.trim() ?? ''
  const label = variant && !name.includes(variant) ? `${name} (${variant})` : name
  return `${formatQty(item.quantity)}× ${escapeHtml(label)}`
}

/** PayTR failed_reason_msg boşsa kilit ekranı için kısa yedek metin. */
export function normalizePaytrFailureReason(reason: string | null | undefined): string {
  const text = (reason ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return 'Ödeme tamamlanmadı'
  if (text.length <= FAILURE_REASON_MAX) return text
  return `${text.slice(0, FAILURE_REASON_MAX - 1).trimEnd()}…`
}

export function orderNoticeKindForStatus(status: string | null | undefined): OrderNoticeKind | null {
  switch (status) {
    case 'paid':
      return 'paid'
    case 'shipped':
      return 'shipped'
    case 'cancelled':
      return 'cancelled'
    case 'refunded':
      return 'refunded'
    default:
      return null
  }
}

/**
 * Variant A gövde. "Panelde aç" bu metne yazılmaz; çağıran inline butonu ekler.
 */
export function formatOrderTelegramNotice(
  kind: OrderNoticeKind,
  order: NoticeOrder,
  opts?: { items?: NoticeItem[]; failureReason?: string | null },
): string {
  const number = escapeHtml(order.order_number?.trim() || '—')
  const name = escapeHtml(order.customer_name?.trim() || 'Müşteri')
  const place = deliveryPlace(order.shipping_address)
  const placeHtml = place ? escapeHtml(place) : ''

  if (kind === 'shipped') {
    const lines = [`📦 ${number} · Kargoda`, placeHtml ? `${name} · ${placeHtml}` : name]
    const tracking = order.tracking_number?.trim() ?? ''
    if (tracking) lines.push(`Takip: ${escapeHtml(tracking)}`)
    return lines.join('\n')
  }

  const head = `${NOTICE_EMOJI[kind]} ${money(order.total_amount)} · ${number}`

  if (kind === 'failed') {
    return `${head}\n${name} · ${escapeHtml(normalizePaytrFailureReason(opts?.failureReason))}`
  }
  if (kind === 'cancelled') {
    return `${head}\n${name} · İptal edildi`
  }
  if (kind === 'refunded') {
    return `${head}\n${name} · İade tamamlandı`
  }

  const second = kind === 'pending'
    ? [name, placeHtml, 'Ödeme bekleniyor'].filter(Boolean).join(' · ')
    : [name, placeHtml].filter(Boolean).join(' · ')
  const lines = [head, second]
  for (const item of opts?.items ?? []) lines.push(itemLine(item))
  return lines.join('\n')
}
