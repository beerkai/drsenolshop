// ═══════════════════════════════════════════════════════════════
// Üst şerit metni — kampanya (campaign.ts) + kargo (shipping-policy)
// ═══════════════════════════════════════════════════════════════

import { getCampaignConfig, isCampaignActive } from '@/lib/campaign'
import {
  HEADER_ANNOUNCEMENT_EN,
  HEADER_ANNOUNCEMENT_TR,
  SHIPPING_FREE_THRESHOLD,
} from '@/lib/shipping-policy'

const DESKTOP_SEP = ' ✦ '

export type CampaignBarMessages = {
  mobile: string
  desktop: string
}

function shippingLineTrLong(): string {
  const n = SHIPPING_FREE_THRESHOLD.toLocaleString('tr-TR')
  return `${n} TL ve üzeri ücretsiz kargo`
}

function shippingLineTrShort(): string {
  const n = SHIPPING_FREE_THRESHOLD.toLocaleString('tr-TR')
  return `${n} TL üzeri ücretsiz kargo`
}

/** Mobil tek satır + masaüstü tam metin. */
export function formatCampaignBarMessages(
  locale: 'tr' | 'en',
  now = Date.now(),
): CampaignBarMessages {
  const config = getCampaignConfig()
  if (!isCampaignActive(now, config)) {
    if (locale === 'en') {
      return {
        mobile: 'Free shipping over 2,000 TL',
        desktop: HEADER_ANNOUNCEMENT_EN,
      }
    }
    return {
      mobile: shippingLineTrShort(),
      desktop: HEADER_ANNOUNCEMENT_TR,
    }
  }

  if (locale === 'en') {
    return {
      mobile: `New Year ${config.percent}% off · Free over 2,000 TL`,
      desktop: `New Year selection: ${config.percent}% off${DESKTOP_SEP}${HEADER_ANNOUNCEMENT_EN}`,
    }
  }

  const pct = config.percent
  const shortShipping = shippingLineTrShort()
  return {
    mobile: `Yılbaşına özel %${pct} · ${shortShipping}`,
    desktop: `Yılbaşı seçkisinde %${pct} indirim${DESKTOP_SEP}${shippingLineTrLong()}`,
  }
}

/** Geriye dönük: yalnızca masaüstü metni. */
export function formatCampaignBarMessage(
  locale: 'tr' | 'en',
  now = Date.now(),
): string {
  return formatCampaignBarMessages(locale, now).desktop
}