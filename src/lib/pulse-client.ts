'use client'

// Anonim nabız kimliği — localStorage, PII yok

const STORAGE_KEY = 'ds-visit'
const CART_MARK_KEY = 'ds-cart-pulse'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

let memoryId = ''

export function getPulseSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEY)
    if (existing && UUID.test(existing)) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(STORAGE_KEY, id)
    return id
  } catch {
    if (!memoryId) memoryId = crypto.randomUUID()
    return memoryId
  }
}

/** Gün içinde oturum başına tek sepet işareti */
export function notifyCartPulseOnce(): void {
  if (typeof window === 'undefined' || navigator.webdriver) return
  try {
    if (sessionStorage.getItem(CART_MARK_KEY) === '1') return
  } catch {
    return
  }
  const id = getPulseSessionId()
  if (!UUID.test(id)) return
  fetch('/api/site-pulse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, cart: true }),
    keepalive: true,
    credentials: 'omit',
  })
    .then(() => {
      try {
        sessionStorage.setItem(CART_MARK_KEY, '1')
      } catch {}
    })
    .catch(() => {})
}

/** Her sepete eklemede ürün bazlı olay — tablo yoksa sessizce düşer */
export function notifyCartAddEvent(payload: {
  productId: string
  slug: string
  name: string
  quantity: number
}): void {
  if (typeof window === 'undefined' || navigator.webdriver) return
  const title = payload.name?.trim()
  if (!title) return
  const quantity = Math.min(999, Math.max(1, Math.floor(payload.quantity) || 1))
  fetch('/api/track/cart-add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      product_id: payload.productId,
      product_slug: payload.slug,
      product_title: title,
      quantity,
    }),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {})
}