'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { hasOptionalAnalyticsConsent } from '@/lib/cookie-consent-storage'
import { CONSENT_CHANGED_EVENT } from '@/lib/consent'

// ═══════════════════════════════════════════════════════════════
// Plausible — yalnızca analitik izni sonrası (pazarlama izninden bağımsız)
// ═══════════════════════════════════════════════════════════════

export default function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!domain) return
    const sync = () => setEnabled(hasOptionalAnalyticsConsent())
    sync()
    window.addEventListener(CONSENT_CHANGED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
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
