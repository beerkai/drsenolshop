// ═══════════════════════════════════════════════════════════════
// POST /api/meta/events — ödeme adımına giriş (InitiateCheckout)
// ─ Ödeme sayfasında Pixel betiği yüklenmez (form alanları otomatik
//   eşleştirmeye açılmasın); olay sunucudan Conversions API ile gider.
// ─ Sunucu izni DB kaydından doğrular; tutarı güncel katalogdan hesaplar.
// ─ Yanıt her durumda 200/204 benzeri sessiz: ödeme akışını etkilemez.
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { readConsentFromCookieHeader, hasMarketingConsent } from '@/lib/consent'
import { verifyMarketingConsent } from '@/lib/consent-records'
import { getCapiConfig } from '@/lib/meta/config'
import { buildCapiUserData, sendCapiEvents } from '@/lib/meta/capi'
import { buildMetaCustomData, isValidMetaEventId } from '@/lib/meta/events'
import { purchaseEventSourceUrl } from '@/lib/meta/purchase'
import { validateCartItems, type ClientCartItem } from '@/lib/orders'
import { clientIpFromHeaders, isSameOriginRequest } from '@/lib/request-origin'
import { isUuid } from '@/lib/consent'
import { logMetaCapiDelivery } from '@/lib/meta/delivery-log'

export const dynamic = 'force-dynamic'

const MAX_LINES = 30

function quiet(sent: boolean, reason?: string) {
  return NextResponse.json({ ok: true, sent, ...(reason ? { reason } : {}) })
}

function parseItems(raw: unknown): ClientCartItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_LINES) return null
  const items: ClientCartItem[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') return null
    const { productId, variantId, quantity } = entry as Record<string, unknown>
    if (!isUuid(productId)) return null
    if (variantId !== null && variantId !== undefined && !isUuid(variantId)) return null
    const qty = Number(quantity)
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) return null
    items.push({ productId, variantId: (variantId as string | null | undefined) ?? null, quantity: qty })
  }
  return items
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false }, { status: 403 })

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  if (body.event_name !== 'InitiateCheckout' || !isValidMetaEventId(body.event_id)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const items = parseItems(body.items)
  if (!items) return NextResponse.json({ ok: false }, { status: 400 })

  const cfg = getCapiConfig()
  if (!cfg.ok) return quiet(false, 'disabled')

  const cookieHeader = request.headers.get('cookie')
  const consent = readConsentFromCookieHeader(cookieHeader)
  if (!hasMarketingConsent(consent)) return quiet(false, 'no_consent')
  const verified = await verifyMarketingConsent(consent?.subjectId)
  if (!verified.ok) return quiet(false, 'consent_unverified')

  const validated = await validateCartItems(items)
  if (!validated.ok) return quiet(false, 'cart_invalid')

  const custom = buildMetaCustomData(
    validated.lines.map((line) => ({
      productId: line.productId,
      variantId: line.variantId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    })),
    { includeNumItems: true },
  )
  if (!custom) return quiet(false, 'cart_invalid')

  const result = await sendCapiEvents(cfg.config, [
    {
      event_name: 'InitiateCheckout',
      event_time: Math.floor(Date.now() / 1000),
      event_id: body.event_id,
      action_source: 'website',
      event_source_url: purchaseEventSourceUrl(),
      user_data: buildCapiUserData({
        ip: clientIpFromHeaders(request.headers),
        userAgent: request.headers.get('user-agent'),
        cookieHeader,
      }),
      custom_data: custom,
    },
  ])
  if (!result.ok) {
    console.error('[api/meta/events] InitiateCheckout gönderilemedi:', result.error)
    void logMetaCapiDelivery({
      event_name: 'InitiateCheckout',
      event_id: body.event_id as string,
      delivery_status: 'failed',
      http_status: result.status ?? null,
      events_received: 0,
      error_category: result.error,
      attempt_count: 1,
    })
    return quiet(false, 'send_failed')
  }
  void logMetaCapiDelivery({
    event_name: 'InitiateCheckout',
    event_id: body.event_id as string,
    delivery_status: 'sent',
    http_status: 200,
    events_received: result.eventsReceived,
    attempt_count: 1,
  })
  return quiet(true)
}
