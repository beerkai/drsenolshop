'use client'

// ═══════════════════════════════════════════════════════════════
// Pazarlama iniş URL'si — sessionStorage (yalnız onaylı UTM)
// ═══════════════════════════════════════════════════════════════

import { hasMarketingConsentNow } from '@/lib/cookie-consent-storage'
import {
  MARKETING_LANDING_SESSION_KEY,
  parseApprovedUtmFromLandingUrl,
} from '@/lib/meta/marketing-attribution'
import { sanitizeUrlForMeta } from '@/lib/meta/url'

export function captureMarketingLandingFromBrowser(): void {
  if (!hasMarketingConsentNow()) return
  try {
    const clean =
      sanitizeUrlForMeta(
        `${window.location.pathname}${window.location.search}`,
        window.location.origin,
      ) ?? ''
    if (!clean) return
    const parsed = parseApprovedUtmFromLandingUrl(clean)
    if (!parsed.marketing_utm_campaign) return
    sessionStorage.setItem(MARKETING_LANDING_SESSION_KEY, clean)
  } catch {
    // sessiz
  }
}

export function readMarketingLandingFromSession(): string | null {
  try {
    return sessionStorage.getItem(MARKETING_LANDING_SESSION_KEY)
  } catch {
    return null
  }
}