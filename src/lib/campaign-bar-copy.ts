// ═══════════════════════════════════════════════════════════════
// Üst şerit metni — kampanya (campaign.ts) + kargo (shipping-policy)
// ═══════════════════════════════════════════════════════════════

import { getCampaignConfig, isCampaignActive } from '@/lib/campaign'
import {
  HEADER_ANNOUNCEMENT_EN,
  HEADER_ANNOUNCEMENT_TR,
  SHIPPING_FREE_THRESHOLD,
} from '@/lib/shipping-policy'

const SEP = ' ✦ '

function shippingLineTr(): string {
  const n = SHIPPING_FREE_THRESHOLD.toLocaleString('tr-TR')
  return `${n} TL ve üzeri ücretsiz kargo`
}

function shippingLineEn(): string {
  return HEADER_ANNOUNCEMENT_EN
}

/** Tek satır kampanya + kargo; kampanya kapalıyken yalnızca kargo metni. */
export function formatCampaignBarMessage(
  locale: 'tr' | 'en',
  now = Date.now(),
): string {
  const config = getCampaignConfig()
  if (!isCampaignActive(now, config)) {
    return locale === 'en' ? shippingLineEn() : HEADER_ANNOUNCEMENT_TR
  }

  const shipping = locale === 'en' ? shippingLineEn() : shippingLineTr()
  if (locale === 'en') {
    const pct = config.percent
    return `New Year selection: ${pct}% off${SEP}${shipping}`
  }

  return `Yılbaşı seçkisinde %${config.percent} indirim${SEP}${shipping}`
}