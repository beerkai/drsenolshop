'use client'

// ═══════════════════════════════════════════════════════════════
// ViewContent — ürün sayfası, seçili varyant ile
// ─ Bileşen ömründe varyant başına bir kez; sekme görünür değilse
//   görünür olana kadar bekler.
// ─ İzin sayfadayken verilirse o anki varyant için bir kez gönderilir;
//   izin öncesi gezinti geriye dönük gönderilmez.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useRef } from 'react'
import { CONSENT_CHANGED_EVENT } from '@/lib/consent'
import { isMetaPixelEnabled } from '@/lib/meta/config'
import { buildMetaCustomData, newMetaEventId } from '@/lib/meta/events'
import { trackBrowserEvent } from '@/lib/meta/pixel-client'

export function useMetaViewContent(input: {
  productId: string
  variantId: string | null
  /** KDV dahil, indirimli birim fiyat (TL) — sayfadaki fiyatla aynı */
  unitPrice: number
}): void {
  const sent = useRef<Set<string>>(new Set())
  const { productId, variantId, unitPrice } = input

  useEffect(() => {
    if (!isMetaPixelEnabled() || !(unitPrice > 0)) return
    const key = variantId ?? productId

    const attempt = () => {
      if (sent.current.has(key)) return
      if (document.visibilityState !== 'visible') return
      const data = buildMetaCustomData([{ productId, variantId, quantity: 1, unitPrice }])
      if (!data) return
      if (trackBrowserEvent('ViewContent', data, newMetaEventId('vc'))) sent.current.add(key)
    }

    attempt()
    document.addEventListener('visibilitychange', attempt)
    window.addEventListener(CONSENT_CHANGED_EVENT, attempt)
    return () => {
      document.removeEventListener('visibilitychange', attempt)
      window.removeEventListener(CONSENT_CHANGED_EVENT, attempt)
    }
  }, [productId, variantId, unitPrice])
}
