// ═══════════════════════════════════════════════════════════════
// PayTR başarısız callback — Telegram yalnızca ilk geçişte
// ─ PayTR timeout (~30 dk) ve OK gecikince aynı merchant_oid için
//   birkaç failed POST'u aynı dakikada yollayabiliyor.
// ─ Okuma anında hepsi hâlâ pending görünebilir; kazanan tek
//   koşullu UPDATE'tir. claimed=false ise mesaj yok.
// ═══════════════════════════════════════════════════════════════

export interface PaytrFailureOrderState {
  payment_status?: string | null
  status?: string | null
}

/**
 * Failed UPDATE yalnızca henüz kapanmamış ödemeyi yazar.
 * failed / captured / refunded satır 0 döner → Telegram yok.
 */
export const PAYTR_FAILURE_CLAIM_FILTER =
  'payment_status.eq.pending,payment_status.eq.authorized,payment_status.is.null'

const SILENT_PAYMENT = new Set(['failed', 'captured', 'refunded'])
const SILENT_ORDER = new Set(['cancelled', 'refunded'])

/** Sipariş bu haldeyken failed callback operatöre tekrar bağırmaz. */
export function shouldNotifyPaytrPaymentFailure(order: PaytrFailureOrderState): boolean {
  if (SILENT_PAYMENT.has(order.payment_status ?? '')) return false
  if (SILENT_ORDER.has(order.status ?? '')) return false
  return true
}

/**
 * claimed: payment_status pending/authorized/null iken UPDATE satır döndürdü.
 * Paralel callback'lerden yalnız biri claimed=true olur.
 */
export function paytrFailureSendsTelegram(input: {
  order: PaytrFailureOrderState
  claimed: boolean
}): boolean {
  return input.claimed && shouldNotifyPaytrPaymentFailure(input.order)
}
