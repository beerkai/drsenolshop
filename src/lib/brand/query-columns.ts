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
      customer_name, customer_email, total_amount, created_at, is_test,
      invoice_sent_at,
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

export const CART_VARIANTS_MULTILINE = `,
      variants:product_variants (
        id, price, discount_price, compare_price, stock, stock_quantity,
        is_active, is_default, display_order, label, variant_value, weight_grams, volume_ml, images
      )
    `

/** main@getProductsForCart — filtre kapalıyken birebir aynı select gövdesi */
export const CART_PRODUCTS_SELECT_MAIN = `
      ${cartProductSelectCore()}${CART_VARIANTS_MULTILINE}`

/** getProductsForCart PostgREST select (ardından mutlaka .in('id', ids) zincirlenir) */
export function cartProductsForCartSelect(): string {
  return `
      ${cartProductSelect()}${CART_VARIANTS_MULTILINE}`
}

/** Test: filtre kapalıyken select ifadelerinde "brand" geçmemeli */
export function storefrontSelectsOmitBrandWhenFilterOff(): boolean {
  if (isBrandDbFilterEnabled()) return true
  const samples = [orderCouponConsumeSelect(), adminOrdersListSelect(), cartProductSelect(), cartProductsForCartSelect()]
  return samples.every((s) => !/\bbrand\b/.test(s))
}