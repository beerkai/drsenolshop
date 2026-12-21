'use client'

// ═══════════════════════════════════════════════════════════════
// Meta Pixel köprüsü — sayfa görüntüleme + izin değişikliği
// ─ Pazarlama izni yoksa hiçbir şey yüklemez/göndermez.
// ─ Yol değişiminde bir PageView; prefetch/yeniden render tetiklemez.
// ─ Pixel yüklüyken ödeme/hesap yoluna geçilirse sayfa betiksiz yenilenir.
// ═══════════════════════════════════════════════════════════════

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { CONSENT_CHANGED_EVENT } from '@/lib/consent'
import { hasMarketingConsentNow } from '@/lib/cookie-consent-storage'
import { isMetaPixelEnabled } from '@/lib/meta/config'
import { pixelMustUnloadFor, reloadWithoutPixel, revokeBrowserTracking, trackPageView } from '@/lib/meta/pixel-client'

export default function MetaPixel() {
  const pathname = usePathname()

  useEffect(() => {
    if (!isMetaPixelEnabled()) return
    if (pixelMustUnloadFor(window.location.pathname)) {
      reloadWithoutPixel()
      return
    }
    trackPageView()
  }, [pathname])

  useEffect(() => {
    if (!isMetaPixelEnabled()) return
    const onChange = () => {
      if (hasMarketingConsentNow()) trackPageView()
      else revokeBrowserTracking()
    }
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange)
  }, [])

  return null
}
