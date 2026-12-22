// ═══════════════════════════════════════════════════════════════
// InitiateCheckout — ödeme sayfasında, sepet sunucuda doğrulandıktan sonra
// ─ Aynı sepet imzası için sekme oturumunda bir kez (yenileme tekrar etmez).
//   İstek ağda düşerse işaret kalkar; sonraki açılış yeniden dener.
// ─ Pixel'i bırakmak için yenilenen sayfa göndermez (yeni sayfa gönderir).
// ─ Ödeme sayfasında Pixel betiği yok; olay sunucu üzerinden gider ve
//   sunucu izni kendi kaydından tekrar doğrular.
// ═══════════════════════════════════════════════════════════════

import { hasMarketingConsentNow } from '@/lib/cookie-consent-storage'
import { getMetaPixelId } from '@/lib/meta/config'
import { cartSignature, newMetaEventId } from '@/lib/meta/events'
import { isPixelUnloading } from '@/lib/meta/pixel-client'

const SESSION_KEY = 'ds_meta_ic'

export interface InitiateCheckoutLine {
  productId: string
  variantId: string | null
  quantity: number
}

function alreadySent(signature: string): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === signature
  } catch {
    return false
  }
}

function markSent(signature: string): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, signature)
  } catch {
    // sessiz
  }
}

function unmarkSent(signature: string): void {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === signature) window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // sessiz
  }
}

/** Gönderim denendiyse true (ağ sonucu beklenmez, akışı etkilemez). */
export function sendInitiateCheckout(lines: InitiateCheckoutLine[]): boolean {
  if (typeof window === 'undefined' || lines.length === 0) return false
  if (!getMetaPixelId() || !hasMarketingConsentNow() || isPixelUnloading()) return false
  const signature = cartSignature(lines)
  if (alreadySent(signature)) return false
  markSent(signature)
  void fetch('/api/meta/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    keepalive: true,
    body: JSON.stringify({
      event_name: 'InitiateCheckout',
      event_id: newMetaEventId('ic'),
      items: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })),
    }),
  })
    .then((res) => {
      if (!res.ok) unmarkSent(signature)
    })
    .catch(() => unmarkSent(signature))
  return true
}
