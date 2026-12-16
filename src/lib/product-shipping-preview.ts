// ═══════════════════════════════════════════════════════════════
// Ürün sayfası — sepet + seçili satır ile kargo önizlemesi
// ─ /api/cart/validate + calculateShipping ile aynı eşik / birim
// ═══════════════════════════════════════════════════════════════

import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
import { SHIPPING_WINDOW } from '@/lib/shipping-copy'
import { formatPrice } from '@/lib/format'
import { calculateShipping, type ShippingConfig } from '@/lib/site-settings'
import { isIntroPackageSlug, introPackageListPrice } from '@/lib/intro-packages'
import { standardShippingCost } from '@/lib/standard-shipping'

export type ShippingPreviewCartLine = {
  id: string
  productId: string
  variantId: string | null
  price: number
  quantity: number
  slug?: string
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function resolveShippingConfigValues(config?: Partial<ShippingConfig>): ShippingConfig {
  return {
    flat_fee: config?.flat_fee ?? SHIPPING_FLAT_FEE,
    free_threshold: config?.free_threshold ?? SHIPPING_FREE_THRESHOLD,
    courier_name: config?.courier_name?.trim() ?? '',
  }
}

/** Sepetteki aynı satır hariç; önizleme adedi ile değiştirilir (çift sayma yok). */
export function previewSubtotalForShipping(
  cartItems: ShippingPreviewCartLine[],
  productId: string,
  variantId: string | null,
  unitPrice: number,
  quantity: number,
): number {
  const previewId = `${productId}:${variantId ?? 'base'}`
  let subtotal = 0
  for (const item of cartItems) {
    if (item.id === previewId) continue
    subtotal += item.price * item.quantity
  }
  subtotal += unitPrice * quantity
  return round2(subtotal)
}

export function productDetailDeliveryLineForSelection(input: {
  cartItems: ShippingPreviewCartLine[]
  productId: string
  variantId: string | null
  slug: string
  unitPrice: number
  listUnitPrice: number
  quantity: number
  config?: Partial<ShippingConfig>
}): string {
  const resolved = resolveShippingConfigValues(input.config)
  const previewId = `${input.productId}:${input.variantId ?? 'base'}`
  const lines = []
  for (const item of input.cartItems) {
    if (item.id === previewId) continue
    const slug = item.slug ?? ''
    const list = isIntroPackageSlug(slug) ? introPackageListPrice(slug) ?? item.price : item.price
    lines.push({
      slug,
      quantity: item.quantity,
      unitPrice: item.price,
      listUnitPrice: list,
    })
  }
  lines.push({
    slug: input.slug,
    quantity: input.quantity,
    unitPrice: input.unitPrice,
    listUnitPrice: input.listUnitPrice,
  })
  const payable = round2(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0))
  const shippingCost = standardShippingCost(lines, payable, resolved)

  if (shippingCost <= 0) {
    if (payable > 0) return `${SHIPPING_WINDOW} · Ücretsiz kargo`
    if (resolved.flat_fee <= 0) return `${SHIPPING_WINDOW} · Kargo ücretsiz`
    return `${SHIPPING_WINDOW} · Kargo ${formatPrice(resolved.flat_fee)}`
  }
  return `${SHIPPING_WINDOW} · Kargo ${formatPrice(shippingCost)}`
}

export function productDetailDeliveryLineForSubtotal(
  subtotal: number,
  config?: Partial<ShippingConfig>,
): string {
  const resolved = resolveShippingConfigValues(config)
  const shippingCost = calculateShipping(subtotal, resolved)

  if (shippingCost <= 0) {
    if (subtotal > 0) {
      return `${SHIPPING_WINDOW} · Ücretsiz kargo`
    }
    if (resolved.flat_fee <= 0) {
      return `${SHIPPING_WINDOW} · Kargo ücretsiz`
    }
    return `${SHIPPING_WINDOW} · Kargo ${formatPrice(resolved.flat_fee)}`
  }

  return `${SHIPPING_WINDOW} · Kargo ${formatPrice(shippingCost)}`
}