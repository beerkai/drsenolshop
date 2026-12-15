// ═══════════════════════════════════════════════════════════════
// Bildirimlerde marka etiketi — Telegram / e-posta konu satırı
// ═══════════════════════════════════════════════════════════════

import { getBrandConfig } from './config'
import type { BrandId } from './types'
import { isBrandId } from './types'

export function orderShopBrand(order: { brand?: string | null; order_number?: string }): BrandId {
  const b = order.brand?.trim().toLowerCase()
  if (isBrandId(b)) return b
  if (order.order_number?.startsWith('GL-')) return 'goldylium'
  return 'drsenol'
}

export function brandNotificationPrefix(order: { brand?: string | null; order_number: string }): string {
  const tag = getBrandConfig(orderShopBrand(order)).telegramTag
  return `[${tag}] `
}