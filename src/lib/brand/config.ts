// ═══════════════════════════════════════════════════════════════
// Marka yapılandırması — vitrin, sipariş, ödeme, SEO
// ═══════════════════════════════════════════════════════════════

import { SITE_EMAILS, SITE_WHATSAPP_DISPLAY } from '../site-contact'
import type { BrandId } from './types'

export interface BrandPalette {
  nightNavy: string
  sapphire: string
  champagneGold: string
  iceBlue: string
  pearlWhite: string
}

export interface BrandConfig {
  id: BrandId
  displayName: string
  legalNamePlaceholder: string
  domain: string
  siteUrl: string
  defaultLocale: string
  orderNumberPrefix: string
  contactEmailPlaceholder: string
  contactPhonePlaceholder: string
  paytrEnvPrefix: 'PAYTR' | 'PAYTR_GOLDYLIUM'
  sitemapBaseUrl: string
  palette: BrandPalette
  telegramTag: string
}

const DR_SENOL_SITE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://drsenol.shop'

export const BRAND_CONFIG: Record<BrandId, BrandConfig> = {
  drsenol: {
    id: 'drsenol',
    displayName: 'Dr. Şenol Shop',
    legalNamePlaceholder: 'Dr. Şenol Shop',
    domain: 'drsenol.shop',
    siteUrl: DR_SENOL_SITE,
    defaultLocale: 'tr',
    orderNumberPrefix: 'DS',
    contactEmailPlaceholder: SITE_EMAILS.hello,
    contactPhonePlaceholder: SITE_WHATSAPP_DISPLAY,
    paytrEnvPrefix: 'PAYTR',
    sitemapBaseUrl: DR_SENOL_SITE,
    palette: {
      nightNavy: '#0A0908',
      sapphire: '#305579',
      champagneGold: '#C9A961',
      iceBlue: '#F4F0E8',
      pearlWhite: '#FAFBF9',
    },
    telegramTag: 'Dr. Şenol',
  },
  goldylium: {
    id: 'goldylium',
    displayName: 'Goldylium',
    legalNamePlaceholder: 'Goldylium Parfüm',
    domain: 'goldylium.com',
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://goldylium.com',
    defaultLocale: 'tr',
    orderNumberPrefix: 'GL',
    contactEmailPlaceholder: 'hello@goldylium.com',
    contactPhonePlaceholder: '+90 000 000 00 00',
    paytrEnvPrefix: 'PAYTR_GOLDYLIUM',
    sitemapBaseUrl: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://goldylium.com',
    palette: {
      nightNavy: '#0C2039',
      sapphire: '#305579',
      champagneGold: '#CFB17C',
      iceBlue: '#EAF0F5',
      pearlWhite: '#FAFBF9',
    },
    telegramTag: 'Goldylium',
  },
}

export function getBrandConfig(brand: BrandId): BrandConfig {
  return BRAND_CONFIG[brand]
}