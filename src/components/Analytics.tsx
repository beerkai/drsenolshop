'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { hasOptionalAnalyticsConsent, readCookieConsent } from '@/lib/cookie-consent-storage'

// ═══════════════════════════════════════════════════════════════
// Plausible — yalnızca çerez tercihi "accepted" sonrası
// ═══════════════════════════════════════════════════════════════

export default function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!domain) return
    const sync = () => setEnabled(hasOptionalAnalyticsConsent())
    sync()
    const onChange = () => sync()
    window.addEventListener('cookie-consent-changed', onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener('cookie-consent-changed', onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [domain])

  useEffect(() => {
    if (!domain) return
    if (readCookieConsent() === 'accepted') setEnabled(true)
  }, [domain])

  if (!domain || !enabled) return null

  return (
    <Script
      defer
      data-domain={domain}
      src="https://plausible.io/js/script.tagged-events.js"
      strategy="afterInteractive"
    />
  )
}