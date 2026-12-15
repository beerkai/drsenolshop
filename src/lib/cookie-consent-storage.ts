// ═══════════════════════════════════════════════════════════════
// Çerez tercihi — localStorage okuma (istemci + analytics kapısı)
// ═══════════════════════════════════════════════════════════════

export const COOKIE_CONSENT_STORAGE_KEY = 'cookie-consent'

export type CookieConsentValue = 'accepted' | 'rejected'

export function readCookieConsent(): CookieConsentValue | null {
  if (typeof window === 'undefined') return null
  try {
    const v = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)
    if (v === 'accepted' || v === 'rejected') return v
    return null
  } catch {
    return null
  }
}

export function hasOptionalAnalyticsConsent(): boolean {
  return readCookieConsent() === 'accepted'
}

export function writeCookieConsent(value: CookieConsentValue): void {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, value)
  } catch {
    // sessiz
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: value }))
  }
}