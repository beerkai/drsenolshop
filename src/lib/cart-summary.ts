// ═══════════════════════════════════════════════════════════════
// Sepet çekmecesi / ödeme dökümü — tutarlar (biçimlendirme UI'da)
// ─ calculateTotals + /api/cart/validate ile aynı sayılar
// ═══════════════════════════════════════════════════════════════

import type { CartTotals } from './cart-totals'

export type CartCampaignSummary = {
  label: string
  /** Sepetin gerçek indirim oranı (liste toplamına göre) */
  percent: number
  savings: number
}

export type CartSummaryAmounts = {
  /** Kampanyasız ürün tutarı (çekmecede "Ürün tutarı") */
  productTotal: number
  discount: number
  discountLabel: string | null
  shipping: number
  estimatedTotal: number
}

/**
 * Sepetin gerçek indirim oranı. Ürünün kendi indirimi kampanya oranından
 * derinse (ör. %40) etiket kampanya taban oranını (%30) göstermesin.
 */
export function cartSavingsPercent(listSubtotal: number, savings: number, fallbackPercent: number): number {
  if (!(listSubtotal > 0)) return fallbackPercent
  return Math.round((Math.max(0, savings) / listSubtotal) * 100)
}

export function summarizeCartAmounts(
  totals: CartTotals,
  campaign: CartCampaignSummary | null,
): CartSummaryAmounts {
  const discount = campaign && campaign.savings > 0 ? campaign.savings : 0
  const productTotal = discount > 0 ? totals.subtotal + discount : totals.subtotal
  const discountLabel =
    discount > 0 && campaign
      ? `${campaign.label} (%${campaign.percent})`
      : null

  return {
    productTotal,
    discount,
    discountLabel,
    shipping: totals.shippingCost,
    estimatedTotal: totals.total,
  }
}

export function freeShippingProgress(
  discountedSubtotal: number,
  freeThreshold: number,
  shippingCost: number,
): { progress: number; remaining: number } {
  if (freeThreshold <= 0 || shippingCost <= 0) {
    return { progress: 1, remaining: 0 }
  }
  const remaining = Math.max(0, freeThreshold - discountedSubtotal)
  const progress = Math.min(1, discountedSubtotal / freeThreshold)
  return { progress, remaining }
}