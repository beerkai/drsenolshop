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
  locale: 'tr' | 'en'
  campaignActive: boolean
  percent: number
  endsAt: string
  shippingShort: string
  shippingLong: string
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
  const shippingShort = locale === 'en' ? 'Free shipping over 2,000 TL' : shippingLineTrShort()
  const shippingLong = locale === 'en' ? HEADER_ANNOUNCEMENT_EN : shippingLineTrLong()

  if (!isCampaignActive(now, config)) {
    if (locale === 'en') {
      return {
        mobile: shippingShort,
        desktop: HEADER_ANNOUNCEMENT_EN,
        locale,
        campaignActive: false,
        percent: config.percent,
        endsAt: config.endsAt,
        shippingShort,
        shippingLong,
      }
    }
    return {
      mobile: shippingShort,
      desktop: HEADER_ANNOUNCEMENT_TR,
      locale,
      campaignActive: false,
      percent: config.percent,
      endsAt: config.endsAt,
      shippingShort,
      shippingLong,
    }
  }

  const pct = config.percent

  if (locale === 'en') {
    return {
      mobile: `New Year ${pct}% off · ${shippingShort}`,
      desktop: `New Year selection: ${pct}% off${DESKTOP_SEP}${HEADER_ANNOUNCEMENT_EN}`,
      locale,
      campaignActive: true,
      percent: pct,
      endsAt: config.endsAt,
      shippingShort,
      shippingLong,
    }
  }

  return {
    mobile: `Yılbaşına özel %${pct} · ${shippingShort}`,
    desktop: `Yılbaşına özel %${pct} · ${shippingLong}`,
    locale,
    campaignActive: true,
    percent: pct,
    endsAt: config.endsAt,
    shippingShort,
    shippingLong,
  }
}

/** Geriye dönük: yalnızca masaüstü metni. */
export function formatCampaignBarMessage(
  locale: 'tr' | 'en',
  now = Date.now(),
): string {
  return formatCampaignBarMessages(locale, now).desktop
}

/** Sayaç gizlenince şeritte gösterilecek kargo-only metin. */
export function formatCampaignBarShippingFallback(
  locale: 'tr' | 'en',
): Pick<CampaignBarMessages, 'mobile' | 'desktop'> {
  const shippingShort = locale === 'en' ? 'Free shipping over 2,000 TL' : shippingLineTrShort()
  const shippingLong = locale === 'en' ? HEADER_ANNOUNCEMENT_EN : shippingLineTrLong()
  return {
    mobile: shippingShort,
    desktop: locale === 'en' ? HEADER_ANNOUNCEMENT_EN : HEADER_ANNOUNCEMENT_TR,
  }
}