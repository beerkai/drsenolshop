// ═══════════════════════════════════════════════════════════════
// PayTR bildirim (callback) işleyicisi — sunucu tarafı
// ─ Hash doğrulanır (sipariş markasına göre merchant)
// ─ Başarılıysa: paid + captured işaretle, stok düş, kupon konsumpsiyonu,
//   sipariş onay maili + Telegram bildir
// ─ Başarısızsa: payment_status='failed', not ekle
// ─ Idempotent: aynı merchant_oid için tekrar gelirse no-op
// ─ Canlıda test_mode=1: hash geçerliyse siparişe dokunulmaz, PayTR'ye OK
//   (400 dönülmez — PayTR sonsuz retry yapar)
// ═══════════════════════════════════════════════════════════════

import { after } from 'next/server'
import {
  getPaytrCredentialsForBrand,
  isPaytrConfiguredForBrand,
  rejectPaytrTestModeCallback,
  verifyPaytrCallbackWithCredentials,
} from '@/lib/paytr'
import { getSupabaseAdmin } from '@/lib/supabase'
import { sendOrderConfirmation } from '@/lib/email'
import {
  broadcastTelegramMessage,
  isTelegramConfigured,
  escapeHtml,
  orderActionKeyboard,
  paymentMethodLabel,
} from '@/lib/telegram'
import { decrementOrderStock, consumeCouponForOrder } from '@/lib/stock'
import { retryWithoutMissingColumns } from '@/lib/order-schema-fallback'
import { brandNotificationPrefix, orderShopBrand } from '@/lib/brand'
import { formatPrice } from '@/types'
import type { Order, OrderItem } from '@/types'

function plain(body: string, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain' } })
}

/**
 * Hash doğrulandıktan sonra prod test_mode callback'i işlenmez;
 * PayTR'ye yine de OK dönülür.
 */
export function skipPaytrOrderUpdateAfterVerifiedHash(form: Record<string, string>): boolean {
  return rejectPaytrTestModeCallback(form)
}

async function findOrderByMerchantOid(merchantOid: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  const supabase = getSupabaseAdmin()

  const { data: orderRow } = await supabase
    .from('orders')
    .select('*')
    .or(`order_number.eq.${merchantOid},payment_ref.eq.${merchantOid}`)
    .maybeSingle()

  let order: Order | null = (orderRow as Order | null) ?? null

  if (!order) {
    const { data: candidates } = await supabase
      .from('orders')
      .select('*')
      .or('order_number.like.DS-%,order_number.like.GL-%')
      .order('created_at', { ascending: false })
      .limit(200)
    const found = (candidates ?? []).find(
      (o: Order) => o.order_number.replace(/[^a-zA-Z0-9]/g, '') === merchantOid
    )
    if (found) order = found as Order
  }

  if (!order) return null

  const { data: items } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('created_at', { ascending: true })

  return { order, items: (items ?? []) as OrderItem[] }
}

/** PayTR form-urlencoded POST gövdesini işler; yanıt "OK" plain text olmalı */
export async function handlePaytrCallback(request: Request): Promise<Response> {
  const text = await request.text()
  const params = new URLSearchParams(text)
  const form: Record<string, string> = {}
  params.forEach((v, k) => { form[k] = v })

  const merchantOid = form.merchant_oid
  if (!merchantOid) return plain('OK', 200)

  const lookup = await findOrderByMerchantOid(merchantOid)
  if (!lookup) {
    console.error('[paytr/callback] sipariş bulunamadı', { merchantOid })
    return plain('OK', 200)
  }

  const { order, items } = lookup
  const brand = orderShopBrand(order)

  if (!isPaytrConfiguredForBrand(brand)) {
    console.error('[paytr/callback] merchant yapılandırılmamış', { brand, merchantOid })
    return plain('OK', 200)
  }

  const cred = getPaytrCredentialsForBrand(brand)
  if (!cred || !verifyPaytrCallbackWithCredentials(form, cred)) {
    console.error('[paytr/callback] hash doğrulanamadı', { merchant_oid: merchantOid, brand })
    return plain('PAYTR notification failed: bad hash', 400)
  }

  if (skipPaytrOrderUpdateAfterVerifiedHash(form)) {
    console.warn('[paytr/callback] prod test_mode=1 — hash geçti, sipariş güncellenmedi', {
      merchantOid,
      brand,
    })
    return plain('OK', 200)
  }

  const status = form.status
  const totalAmount = form.total_amount
  const failReasonCode = form.failed_reason_code
  const failReasonMsg = form.failed_reason_msg

  const supabase = getSupabaseAdmin()
  const tag = brandNotificationPrefix(order)

  if (order.payment_status === 'captured' && status === 'success') {
    return plain('OK', 200)
  }

  if (status === 'success') {
    const paytrMeta = {
      total_amount: totalAmount,
      payment_amount: form.payment_amount,
      installment_count: form.installment_count,
      currency: form.currency,
    }

    const saved = await retryWithoutMissingColumns(
      {
        payment_status: 'captured',
        status: 'paid',
        payment_ref: merchantOid,
        paid_at: new Date().toISOString(),
        paytr_response: paytrMeta,
      },
      (payload) => supabase.from('orders').update(payload).eq('id', order.id).select().maybeSingle(),
    )
    if (saved.dropped.length > 0) {
      console.error('[paytr/callback] şemada olmayan kolonlar atlandı:', saved.dropped.join(', '))
    }
    if (saved.error || !saved.data) {
      console.error('[paytr/callback] ödeme kaydı yazılamadı:', saved.error?.message)
      return plain('ERR', 500)
    }

    const next = saved.data as Order

    await decrementOrderStock(next, items)
    await consumeCouponForOrder(next.id)

    if (isTelegramConfigured()) {
      const paid = next
      after(() => {
        broadcastTelegramMessage(
          `${tag}<b>PayTR · Ödeme alındı</b>\n` +
          `Sipariş: <code>${escapeHtml(paid.order_number)}</code>\n` +
          `Tutar: <b>${escapeHtml(formatPrice(paid.total_amount))}</b>\n` +
          `Müşteri: ${escapeHtml(paid.customer_name)}\n` +
          `Ödeme: ${escapeHtml(paymentMethodLabel(paid.payment_method))}`,
          { replyMarkup: { inline_keyboard: orderActionKeyboard(paid) } }
        ).catch((err) => console.error('[paytr/callback] telegram:', err))
      })
    }

    ;(async () => {
      try {
        const mail = await sendOrderConfirmation({
          order: next,
          items,
          bankInfo: null,
        })
        if (!mail.ok && mail.error !== 'not_configured') {
          console.error('[paytr/callback] onay mail hatası:', mail.error)
        }
      } catch (err) {
        console.error('[paytr/callback] mail hatası:', err)
      }
    })()
  } else {
    const failed = await retryWithoutMissingColumns(
      {
        payment_status: 'failed',
        paytr_response: {
          failed_reason_code: failReasonCode,
          failed_reason_msg: failReasonMsg,
          total_amount: totalAmount,
        },
        notes: [order.notes, `PayTR fail: ${failReasonCode} ${failReasonMsg}`].filter(Boolean).join(' · '),
      },
      (payload) => supabase.from('orders').update(payload).eq('id', order.id).select('id').maybeSingle(),
    )
    if (failed.error) {
      console.error('[paytr/callback] başarısız ödeme kaydı yazılamadı:', failed.error.message)
    }
    console.warn('[paytr/callback] payment failed', { merchantOid, code: failReasonCode, msg: failReasonMsg })
    if (isTelegramConfigured()) {
      const failedOrder = order
      const reason = [failReasonCode, failReasonMsg].filter(Boolean).join(' ')
      after(() => {
        broadcastTelegramMessage(
          `${tag}<b>PayTR · Ödeme başarısız</b>\n` +
          `Sipariş: <code>${escapeHtml(failedOrder.order_number)}</code>\n` +
          `Müşteri: ${escapeHtml(failedOrder.customer_name)}\n` +
          (reason ? `Sebep: ${escapeHtml(reason)}` : '')
        ).catch((err) => console.error('[paytr/callback] telegram fail:', err))
      })
    }
  }

  return plain('OK', 200)
}