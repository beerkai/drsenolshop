// ═══════════════════════════════════════════════════════════════
// Plausible özel olayları — yalnızca tarayıcıda, domain varsa
// ═══════════════════════════════════════════════════════════════

import { hasOptionalAnalyticsConsent } from '@/lib/cookie-consent-storage'

export type AnalyticsEventProps = Record<string, string | number | boolean>

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: AnalyticsEventProps }) => void
  }
}

export function trackEvent(name: string, props?: AnalyticsEventProps): void {
  if (typeof window === 'undefined') return
  try {
    if (!hasOptionalAnalyticsConsent()) return
    window.plausible?.(name, props ? { props } : undefined)
  } catch {
    // Analytics asla UX'i kırmamalı
  }
}

/** Oturum başına tek kayıt — çift sayımı önler */
export function trackEventOnce(storageKey: string, name: string, props?: AnalyticsEventProps): void {
  if (typeof window === 'undefined') return
  try {
    const flagKey = `drsenol_evt_${storageKey}`
    if (sessionStorage.getItem(flagKey)) return
    sessionStorage.setItem(flagKey, '1')
  } catch {
    // storage yoksa yine de tek seferlik denenebilir
  }
  trackEvent(name, props)
}
