'use client'

// Mağaza sekmesi açıkken rastgele bir kimlikle nabız bırakır.
// Kimlik tarayıcıda kalır, sunucuda yalnız son 10 dakika tutulur.
// Admin sayfalarında bu bileşen yok.

import { getPulseSessionId } from '@/lib/pulse-client'
import { PULSE_CLIENT_INTERVAL_MS } from '@/lib/pulse-constants'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

export default function PresenceBeacon() {
  const pathname = usePathname()

  useEffect(() => {
    if (navigator.webdriver) return
    const id = getPulseSessionId()
    if (!id) return

    const send = () => {
      if (document.visibilityState === 'hidden') return
      const path = window.location.pathname.slice(0, 80)
      fetch('/api/site-pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, path }),
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {})
    }

    send()
    const timer = window.setInterval(send, PULSE_CLIENT_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') send()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [pathname])

  return null
}
