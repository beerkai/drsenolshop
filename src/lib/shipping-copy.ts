// ═══════════════════════════════════════════════════════════════
// Kargo politikası metinleri — admin `shipping_config` ile senkron
// ═══════════════════════════════════════════════════════════════

import { formatPrice } from '@/types'
import type { ShippingConfig } from '@/lib/site-settings'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'

export const SHIPPING_CUTOFF = "hafta içi 14:00"
export const SHIPPING_WINDOW = '2–4 iş günü'

function resolveShippingFees(config?: Partial<ShippingConfig>) {
  const flat_fee = config?.flat_fee ?? SHIPPING_FLAT_FEE
  const free_threshold = config?.free_threshold ?? SHIPPING_FREE_THRESHOLD
  return { flat_fee, free_threshold }
}

/** Ürün detay — tek satır teslimat / kargo özeti (mobil) */
export function productDetailDeliveryLine(config?: Partial<ShippingConfig>): string {
  const { flat_fee } = resolveShippingFees(config)
  if (flat_fee <= 0) {
    return `${SHIPPING_WINDOW} · Kargo ücretsiz`
  }
  return `${SHIPPING_WINDOW} · Kargo ${formatPrice(flat_fee)}`
}

/** Akordeon — kargo ve iade gövdesi (kısa) */
export function productDetailShippingAccordionText(config?: Partial<ShippingConfig>): string {
  const { flat_fee, free_threshold } = resolveShippingFees(config)
  const feeLine =
    flat_fee <= 0
      ? 'Türkiye içi kargo ücretsizdir.'
      : free_threshold > 0
        ? `${formatPrice(free_threshold)} ve üzeri siparişlerde kargo ücretsizdir; altında ${formatPrice(flat_fee)} uygulanır.`
        : `Kargo ücreti ${formatPrice(flat_fee)} olarak uygulanır.`
  return `${feeLine} Ödemesi ${SHIPPING_CUTOFF}'e kadar onaylanan siparişler aynı iş günü kargoya verilir; teslimat tipik olarak ${SHIPPING_WINDOW} sürer. Teslimden itibaren 14 gün cayma hakkınız vardır.`
}

export interface ShippingCopy {
  intro: string
  items: string[]
  courierLine: string | null
}

export function shippingCopy(config: ShippingConfig): ShippingCopy {
  const { flat_fee, free_threshold, courier_name } = config
  const courierLine = courier_name
    ? `Anlaşmalı kargo: ${courier_name}.`
    : null

  const cadence = [
    `Aynı gün kargo: ${SHIPPING_CUTOFF}'e kadar onaylanan ödemelerde`,
    `Türkiye geneli teslimat: ${SHIPPING_WINDOW}`,
  ]

  if (flat_fee <= 0) {
    return {
      intro:
        'Türkiye içi siparişlerde kargo ücretsizdir. Ödenecek tutar, sipariş özetinde KDV dahil olarak gösterilir.',
      items: ['Türkiye içi kargo: ücretsiz', ...cadence],
      courierLine,
    }
  }

  if (free_threshold > 0) {
    return {
      intro: `${formatPrice(free_threshold)} ve üzeri siparişlerde kargo ücretsizdir. Eşiğin altındaki siparişlerde kargo ücreti ${formatPrice(flat_fee)} olarak uygulanır.`,
      items: [
        `${formatPrice(free_threshold)} altı siparişler: ${formatPrice(flat_fee)}`,
        `${formatPrice(free_threshold)} ve üzeri siparişler: ücretsiz`,
        ...cadence,
      ],
      courierLine,
    }
  }

  return {
    intro: `Kargo ücreti ${formatPrice(flat_fee)} olarak uygulanır. Ödenecek tutar sipariş özetinde gösterilir.`,
    items: [`Türkiye içi kargo: ${formatPrice(flat_fee)}`, ...cadence],
    courierLine,
  }
}
