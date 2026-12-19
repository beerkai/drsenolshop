// ═══════════════════════════════════════════════════════════════
// Ürün bazlı sepete ekleme — fire-and-forget, UX'i bloklamaz
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { insertCartAddEvent } from '@/lib/cart-summary-widget'

export const dynamic = 'force-dynamic'

function looksLikeBot(ua: string | null): boolean {
  if (!ua) return false
  return /bot|crawler|spider|slurp|preview|lighthouse|headless|wget|curl|python-requests|go-http|httpx|scrapy/i.test(ua)
}

export async function POST(request: Request) {
  if (looksLikeBot(request.headers.get('user-agent'))) {
    return NextResponse.json({ ok: true })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const record = body && typeof body === 'object' ? body as Record<string, unknown> : {}
  const product_title = typeof record.product_title === 'string' ? record.product_title : ''
  if (!product_title.trim()) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const product_id = typeof record.product_id === 'string' ? record.product_id : null
  const product_slug = typeof record.product_slug === 'string' ? record.product_slug : null
  const quantity = typeof record.quantity === 'number' ? record.quantity : 1

  await insertCartAddEvent({ product_id, product_slug, product_title, quantity })
  return NextResponse.json({ ok: true })
}