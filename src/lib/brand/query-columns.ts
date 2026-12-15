// ═══════════════════════════════════════════════════════════════
// PostgREST select listeleri — brand kolonu yalnız filtre açıkken
// ═══════════════════════════════════════════════════════════════

import { isBrandDbFilterEnabled } from './db-scope'

export function orderCouponConsumeSelect(): string {
  return isBrandDbFilterEnabled() ? 'coupon_code, brand' : 'coupon_code'
}

export function adminOrdersListSelect(): string {
  const base = `
      id, order_number, status, payment_status, payment_method,
      customer_name, customer_email, total_amount, created_at,
      order_items(id)
    `
  if (!isBrandDbFilterEnabled()) return base
  return base.replace('created_at,', 'created_at, brand,')
}

export function cartProductSelectCore(): string {
  return `id, slug, name, is_active, base_price, tax_rate, stock_quantity, image_url, images`
}

export function cartProductSelect(): string {
  const core = cartProductSelectCore()
  return isBrandDbFilterEnabled() ? `${core}, brand` : core
}

/** Test: filtre kapalıyken select ifadelerinde "brand" geçmemeli */
export function storefrontSelectsOmitBrandWhenFilterOff(): boolean {
  if (isBrandDbFilterEnabled()) return true
  const samples = [orderCouponConsumeSelect(), adminOrdersListSelect(), cartProductSelect()]
  return samples.every((s) => !/\bbrand\b/.test(s))
}