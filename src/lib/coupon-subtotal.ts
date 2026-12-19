// ═══════════════════════════════════════════════════════════════
// Kupon doğrulama tabanı — kampanya sonrası sepet (kargo hariç)
// ─ validateCartItems → unitPrice zaten kampanyalı fiyat
// ═══════════════════════════════════════════════════════════════

import { calculateTotals, type CheckoutLine } from '@/lib/cart-totals'

/** İndirim kodu min. tutar ve yüzde hesabı için kullanılan ara toplam (kargo hariç). */
export function couponEligibleSubtotal(lines: CheckoutLine[]): number {
  return calculateTotals(lines, { shippingCost: 0 }).subtotal
}