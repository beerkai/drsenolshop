// ═══════════════════════════════════════════════════════════════
// POST /api/orders — yeni sipariş oluşturma
// ═══════════════════════════════════════════════════════════════

import { NextResponse, after } from 'next/server'
import { createOrder, type CreateOrderInput } from '@/lib/orders'
import { notifyNewOrder } from '@/lib/telegram'
import { sendOrderConfirmation } from '@/lib/email'
import { getBankInfo } from '@/lib/site-settings'
import { requireSupabaseServer } from '@/lib/supabase-server'
import { recordPurchaseAttributionSafely } from '@/lib/meta/purchase'
import { marketingUtmForOrderCreate } from '@/lib/meta/marketing-attribution'
import { clientIpFromHeaders } from '@/lib/request-origin'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, code: 'INVALID_INPUT', message: 'Geçersiz JSON gövdesi' },
      { status: 400 }
    )
  }

  // Minimal tip kontrolü — createOrder ayrıca detaylı validasyon yapar
  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { ok: false, code: 'INVALID_INPUT', message: 'Geçersiz istek gövdesi' },
      { status: 400 }
    )
  }

  const input = body as CreateOrderInput

  // Logged-in müşteri varsa user_id'yi server-side stamp et (client'tan gelen
  // user_id güvenilmez; her zaman session'dan override).
  try {
    const supabase = await requireSupabaseServer()
    const { data: { user } } = await supabase.auth.getUser()
    input.user_id = user?.id ?? null
  } catch {
    input.user_id = null
  }

  const marketingUtm = await marketingUtmForOrderCreate({
    cookieHeader: request.headers.get('cookie'),
    marketingLandingUrl:
      typeof input.marketing_landing_url === 'string' ? input.marketing_landing_url : null,
  })

  const result = await createOrder(input, { marketingUtm })

  if (!result.ok) {
    const status =
      result.code === 'INVALID_INPUT'      ? 400 :
      result.code === 'OUT_OF_STOCK'        ? 409 :
      result.code === 'PRODUCT_NOT_FOUND'   ? 404 :
      result.code === 'NO_CONFIG'           ? 503 :
      500
    return NextResponse.json(result, { status })
  }

  // Meta Purchase eşleştirmesi: yalnız kartlı ödeme + doğrulanmış pazarlama
  // izni. Ödeme bildirimi gelmeden kayıt hazır olsun diye kısa süre beklenir;
  // hata/zaman aşımı siparişi etkilemez (gecikmeli kayıt cron'da tamamlanır).
  if (result.order.payment_method === 'paytr') {
    await Promise.race([
      recordPurchaseAttributionSafely({
        order: result.order,
        cookieHeader: request.headers.get('cookie'),
        ip: clientIpFromHeaders(request.headers),
        userAgent: request.headers.get('user-agent'),
      }),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ])
  }

  // Telegram + e-mail bildirimleri — sipariş başarısını etkilemez
  after(() => {
    notifyNewOrder(result.order, result.items).catch((err) => {
      console.error('[api/orders] Telegram bildirimi atılamadı:', err)
    })
  })

  // PayTR siparişlerinde sipariş onay mailini ÖDEME tamamlandığında atıyoruz
  // (paytr-callback success branch). Burada atlanır — yoksa müşteri henüz
  // ödemeden "siparişiniz alındı" maili alıyor, kafa karışıyor.
  if (result.order.payment_method !== 'paytr') {
    ;(async () => {
      try {
        const bankInfo = result.order.payment_method === 'bank_transfer' ? await getBankInfo() : null
        const mail = await sendOrderConfirmation({
          order: result.order,
          items: result.items,
          bankInfo,
        })
        if (!mail.ok && mail.error !== 'not_configured') {
          console.error('[api/orders] sipariş onay maili gönderilemedi:', mail.error)
        }
      } catch (err) {
        console.error('[api/orders] mail gönderim hatası:', err)
      }
    })()
  }

  return NextResponse.json({
    ok: true,
    order_number: result.order.order_number,
    order_id: result.order.id,
    total_amount: result.order.total_amount,
  }, { status: 201 })
}
