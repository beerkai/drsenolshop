// ═══════════════════════════════════════════════════════════════
// Başarılı ödeme — analitik ve müşteri yüzü için ortak kriter
// ═══════════════════════════════════════════════════════════════

export function isOrderPaymentCaptured(
  paymentStatus: string | null | undefined,
): boolean {
  return paymentStatus === 'captured'
}