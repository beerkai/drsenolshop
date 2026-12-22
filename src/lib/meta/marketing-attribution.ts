// ═══════════════════════════════════════════════════════════════
// Sipariş pazarlama UTM alanları (izinli + onaylı kampanya/içerik)
// ─ Kişisel veri veya tam URL saklanmaz; yalnız utm_campaign / utm_content.
// ═══════════════════════════════════════════════════════════════

import { readConsentFromCookieHeader, hasMarketingConsent } from '@/lib/consent'
import { verifyMarketingConsent } from '@/lib/consent-records'
import { sanitizeUrlForMeta } from '@/lib/meta/url'

export const META_AD_UTM_CONTENT_SLUGS = [
  'klasik-tanisma-paketi',
  'matcha-blend',
  'superblend-5',
] as const

function approvedCampaigns(): Set<string> {
  const raw = process.env.META_APPROVED_UTM_CAMPAIGNS?.trim()
  const fromEnv = raw
    ? raw.split(',').map((s) => s.trim()).filter(Boolean)
    : ['drsenol_yilbasi_2026']
  return new Set(fromEnv.map((s) => s.toLowerCase()))
}

function normalizeToken(value: string | null): string | null {
  const v = value?.trim()
  if (!v) return null
  if (v.length > 120) return null
  return v
}

export interface MarketingUtmFields {
  marketing_utm_campaign: string | null
  marketing_utm_content: string | null
}

export function parseApprovedUtmFromLandingUrl(landingUrl: string | null | undefined): MarketingUtmFields {
  const empty: MarketingUtmFields = { marketing_utm_campaign: null, marketing_utm_content: null }
  const raw = landingUrl?.trim()
  if (!raw) return empty

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return empty
  }

  const campaign = normalizeToken(url.searchParams.get('utm_campaign'))
  const content = normalizeToken(url.searchParams.get('utm_content'))
  if (!campaign || !content) return empty

  const campaigns = approvedCampaigns()
  if (!campaigns.has(campaign.toLowerCase())) return empty

  const contentSlug = content.toLowerCase()
  if (!META_AD_UTM_CONTENT_SLUGS.some((slug) => slug === contentSlug)) return empty

  return {
    marketing_utm_campaign: campaign,
    marketing_utm_content: content,
  }
}

/** Ödeme API'si: çerez + istemci landing URL → doğrulanmış UTM alanları. */
export async function marketingUtmForOrderCreate(input: {
  cookieHeader: string | null
  marketingLandingUrl?: string | null
}): Promise<MarketingUtmFields> {
  const consent = readConsentFromCookieHeader(input.cookieHeader)
  if (!hasMarketingConsent(consent) || !consent?.subjectId) {
    return { marketing_utm_campaign: null, marketing_utm_content: null }
  }
  const verified = await verifyMarketingConsent(consent.subjectId)
  if (!verified.ok) {
    return { marketing_utm_campaign: null, marketing_utm_content: null }
  }

  const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://drsenol.shop').replace(/\/$/, '')
  const sanitized = input.marketingLandingUrl
    ? sanitizeUrlForMeta(input.marketingLandingUrl, siteOrigin)
    : null
  return parseApprovedUtmFromLandingUrl(sanitized)
}

export const MARKETING_LANDING_SESSION_KEY = 'ds_marketing_landing'