// ═══════════════════════════════════════════════════════════════
// Telegram Bot komut işleyicileri
// ─ Webhook'a gelen update'lerde komut → handler eşleştirir
// ─ Yetki: TELEGRAM_CHAT_ID veya TELEGRAM_ADMIN_IDS (virgüllü liste)
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin } from './supabase'
import { formatPrice } from '@/types'
import { escapeHtml, orderStatusLabel, paymentMethodLabel, paymentStatusLabel, sendTelegramMessage, answerCallbackQuery, orderActionKeyboard, orderAdminUrl } from './telegram'
import { formatTimeTR, istanbulDayStartIso } from './datetime'
import { canWrite, claimTelegramUpdate, getLatestSession, isAuthorizedChat } from './telegram-state'
import { continueShipPrompt, handleOpsCallback } from './telegram-actions'

interface TelegramUser {
  id: number
  is_bot: boolean
  first_name?: string
  username?: string
}

interface TelegramChat {
  id: number
  type: string
}

export interface TelegramUpdate {
  update_id: number
  message?: {
    message_id: number
    from?: TelegramUser
    chat: TelegramChat
    date: number
    text?: string
  }
  callback_query?: {
    id: string
    from: TelegramUser
    data?: string
    message?: {
      message_id: number
      chat: TelegramChat
    }
  }
}

/** Update'i işle, gerekirse yanıt at */
export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const claimed = await claimTelegramUpdate(update.update_id)
  if (!claimed) return

  if (update.callback_query) {
    await handleCallback(update)
    return
  }

  const msg = update.message
  if (!msg || !msg.text) return

  const chatId = msg.chat.id
  if (!isAuthorizedChat(chatId)) {
    const name = msg.from?.first_name ?? 'arkadaş'
    await sendTelegramMessage(
      [
        `⛔ <b>Yetkin yok ${escapeHtml(name)}.</b>`,
        '',
        `<b>Senin chat ID'n:</b> <code>${chatId}</code>`,
        msg.from?.id != null ? `<b>Kullanıcı ID'n:</b> <code>${msg.from.id}</code>` : '',
        '',
        `Yetki almak için yöneticiye bu ID'leri gönder.`,
        `Sohbet: <code>TELEGRAM_ADMIN_IDS</code> · Yazma: <code>TELEGRAM_WRITER_IDS</code>`,
      ].join('\n'),
      { chatId: String(chatId) }
    )
    return
  }

  const text = msg.text.trim()
  const userId = String(msg.from?.id ?? chatId)

  if (!text.startsWith('/')) {
    const session = await getLatestSession(String(chatId), userId)
    if (session?.kind === 'ship' && session.payload && typeof session.payload === 'object' && 'orderId' in session.payload) {
      if (!canWrite({ chatId, chatType: msg.chat.type, userId: msg.from?.id })) {
        await denyWrite(chatId, msg.from?.id)
        return
      }
      const shipPayload = session.payload as { orderId: string; messageId?: number }
      await continueShipPrompt(chatId, userId, text, String(shipPayload.orderId), shipPayload.messageId)
      return
    }
  }

  // Komutu ayrıştır: "/yeni" veya "/durum DS-2026-0001"
  const [cmdRaw, ...args] = text.split(/\s+/)
  // /command@botname formatını da destekle
  const cmd = cmdRaw.split('@')[0].toLowerCase()

  try {
    switch (cmd) {
      case '/start':
      case '/yardim':
      case '/help':
        await handleHelp(chatId)
        break
      case '/yeni':
        await handleYeni(chatId)
        break
      case '/durum':
        await handleDurum(chatId, args[0])
        break
      case '/stok':
        await handleStok(chatId, args.join(' '))
        break
      case '/ozet':
        await handleOzet(chatId)
        break

      default:
        if (cmd.startsWith('/')) {
          await sendTelegramMessage(
            `Bilinmeyen komut: <code>${escapeHtml(cmd)}</code>\n/yardim ile listele.`,
            { chatId: String(chatId) }
          )
        }
    }
  } catch (err) {
    console.error('[telegram] komut hatası:', err)
    await sendTelegramMessage(
      '❌ Komut işlenirken bir hata oluştu.',
      { chatId: String(chatId) }
    )
  }
}

// ─── /yardim ──────────────────────────────────────────────────
async function handleHelp(chatId: number) {
  const text = [
    '<b>🐝 Dr. Şenol Bot — Komutlar</b>',
    '',
    '<u>SİPARİŞLER (online)</u>',
    '<b>/yeni</b>           Bugünün son 5 siparişi',
    '<b>/durum DS-XXXX</b>  Belirli siparişin detayı',
    '<b>/stok SLUG</b>      Ürün stok durumu',
    '<b>/ozet</b>           Bugünkü ciro ve sipariş özeti',
    '',
    '<b>/yardim</b>         Bu mesaj',
  ].join('\n')
  await sendTelegramMessage(text, { chatId: String(chatId) })
}

// ─── /yeni ──────────────────────────────────────────────────
async function denyWrite(chatId: number, userId?: number) {
  await sendTelegramMessage(
    [
      '<b>Bu işlem için yazma yetkin yok.</b>',
      'Grupta ödeme onayı ve kargo yalnızca <code>TELEGRAM_WRITER_IDS</code> listesindeki kişilerde.',
      userId != null ? `Kullanıcı ID: <code>${userId}</code>` : '',
    ].filter(Boolean).join('\n'),
    { chatId: String(chatId) }
  )
}

async function handleCallback(update: TelegramUpdate) {
  const cb = update.callback_query
  if (!cb?.message) return
  const chatId = cb.message.chat.id
  if (!isAuthorizedChat(chatId)) {
    await answerCallbackQuery(cb.id, 'Yetkin yok', true)
    return
  }
  if (!canWrite({ chatId, chatType: cb.message.chat.type, userId: cb.from.id })) {
    await answerCallbackQuery(cb.id, 'Yazma yetkin yok', true)
    await denyWrite(chatId, cb.from.id)
    return
  }
  const data = cb.data ?? ''
  const userId = String(cb.from.id)
  const ops = await handleOpsCallback(data, chatId, userId, cb.id, cb.message.message_id)
  if (!ops) await answerCallbackQuery(cb.id, 'Bilinmeyen işlem')
}

async function handleYeni(chatId: number) {
  const supabase = getSupabaseAdmin()

  const { data: orders } = await supabase
    .from('orders')
    .select('order_number, customer_name, total_amount, status, created_at')
    .gte('created_at', istanbulDayStartIso())
    .order('created_at', { ascending: false })
    .limit(5)

  if (!orders || orders.length === 0) {
    await sendTelegramMessage('Bugün henüz sipariş yok.', { chatId: String(chatId) })
    return
  }

  const lines = ['<b>📋 Bugünün son siparişleri</b>', '']
  for (const o of orders) {
    const time = formatTimeTR(o.created_at)
    lines.push(`<b>${escapeHtml(o.order_number)}</b> · ${time}`)
    lines.push(`${escapeHtml(o.customer_name)} — ${formatPrice(Number(o.total_amount))} · <i>${escapeHtml(orderStatusLabel(o.status))}</i>`)
    lines.push('')
  }
  await sendTelegramMessage(lines.join('\n'), {
    chatId: String(chatId),
    replyMarkup: {
      inline_keyboard: orders.map((o) => [{ text: o.order_number, url: orderAdminUrl(o.order_number) }]),
    },
  })
}

// ─── /durum DS-XXXX ──────────────────────────────────────────
async function handleDurum(chatId: number, orderNumber?: string) {
  if (!orderNumber) {
    await sendTelegramMessage('Kullanım: <code>/durum DS-2026-0001</code>', { chatId: String(chatId) })
    return
  }

  const supabase = getSupabaseAdmin()
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber.trim().toUpperCase())
    .maybeSingle()

  if (!order) {
    await sendTelegramMessage(`Sipariş bulunamadı: <code>${escapeHtml(orderNumber)}</code>`, { chatId: String(chatId) })
    return
  }

  const { data: items } = await supabase
    .from('order_items')
    .select('product_name, variant_label, quantity, subtotal')
    .eq('order_id', order.id)

  const lines: string[] = []
  lines.push(`<b>📦 ${escapeHtml(order.order_number)}</b>`)
  lines.push(`Durum: <i>${escapeHtml(orderStatusLabel(order.status))}</i> · Ödeme: <i>${escapeHtml(paymentStatusLabel(order.payment_status))}</i> · ${escapeHtml(paymentMethodLabel(order.payment_method))}`)
  lines.push('')
  lines.push(`<b>Müşteri:</b> ${escapeHtml(order.customer_name)}`)
  lines.push(`<b>E-mail:</b> ${escapeHtml(order.customer_email)}`)
  if (order.customer_phone) lines.push(`<b>Telefon:</b> ${escapeHtml(order.customer_phone)}`)
  lines.push('')
  if (items && items.length > 0) {
    lines.push('<b>Ürünler:</b>')
    for (const it of items) {
      const v = it.variant_label ? ` (${it.variant_label})` : ''
      lines.push(`• ${escapeHtml(it.product_name)}${escapeHtml(v)} × ${it.quantity} — ${formatPrice(Number(it.subtotal))}`)
    }
    lines.push('')
  }
  lines.push(`<b>Toplam:</b> ${formatPrice(Number(order.total_amount))}`)
  if (order.tracking_number) lines.push(`<b>Kargo:</b> <code>${escapeHtml(order.tracking_number)}</code>`)

  await sendTelegramMessage(lines.join('\n'), {
    chatId: String(chatId),
    replyMarkup: { inline_keyboard: orderActionKeyboard(order) },
  })
}

// ─── /stok SLUG_VEYA_ISIM ────────────────────────────────────
async function handleStok(chatId: number, query?: string) {
  if (!query?.trim()) {
    await sendTelegramMessage('Kullanım: <code>/stok kestane-bali</code> veya <code>/stok kestane</code>', { chatId: String(chatId) })
    return
  }

  const supabase = getSupabaseAdmin()
  const q = query.trim().replace(/[%_\\,]/g, '')
  const select = `
      slug, name, stock_quantity,
      variants:product_variants(label, variant_value, stock_quantity, is_active)
    `
  const [{ data: bySlug }, { data: byName }] = await Promise.all([
    supabase.from('products').select(select).eq('slug', q).limit(5),
    supabase.from('products').select(select).ilike('name', `%${q}%`).limit(5),
  ])
  const seen = new Set<string>()
  const products = [...(bySlug ?? []), ...(byName ?? [])].filter((p) => {
    if (seen.has(p.slug)) return false
    seen.add(p.slug)
    return true
  }).slice(0, 5)

  if (!products || products.length === 0) {
    await sendTelegramMessage(`Ürün bulunamadı: <code>${escapeHtml(query)}</code>`, { chatId: String(chatId) })
    return
  }

  const lines: string[] = []
  for (const p of products) {
    lines.push(`<b>${escapeHtml(p.name)}</b>`)
    const variants = (p.variants ?? []) as Array<{ label: string | null; variant_value: string | null; stock_quantity: number | null; is_active: boolean | null }>
    if (variants.length === 0) {
      const q = p.stock_quantity ?? 0
      const emoji = q === 0 ? '❌' : q <= 5 ? '⚠️' : '✅'
      lines.push(`${emoji} Stok: <b>${q}</b>`)
    } else {
      for (const v of variants) {
        if (v.is_active === false) continue
        const label = v.label ?? v.variant_value ?? '—'
        const q = v.stock_quantity ?? 0
        const emoji = q === 0 ? '❌' : q <= 5 ? '⚠️' : '✅'
        lines.push(`${emoji} ${escapeHtml(label)}: <b>${q}</b>`)
      }
    }
    lines.push('')
  }
  await sendTelegramMessage(lines.join('\n'), { chatId: String(chatId) })
}

// ─── /ozet ─────────────────────────────────────────────────────
async function handleOzet(chatId: number) {
  const supabase = getSupabaseAdmin()

  const { data: orders } = await supabase
    .from('orders')
    .select('total_amount, status, payment_status, is_test')
    .gte('created_at', istanbulDayStartIso())

  const rows = (orders ?? []).filter((o) => o.is_test !== true)
  const valid = rows.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded')
  const total = valid.length
  const cancelled = rows.filter((o) => o.status === 'cancelled' || o.status === 'refunded').length
  const pending = rows.filter((o) => o.status === 'pending').length
  const toShip = rows.filter((o) => o.status === 'paid' || o.status === 'preparing').length
  const revenue = valid.reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)
  const testSkipped = (orders ?? []).filter((o) => o.is_test === true).length

  const lines = [
    '<b>📊 Bugünün Özeti</b>',
    '',
    `<b>Geçerli sipariş:</b> ${total}`,
    `<b>Bekleyen ödeme:</b> ${pending}`,
    `<b>Kargoya hazır:</b> ${toShip}`,
    `<b>İptal/iade:</b> ${cancelled}`,
    `<b>Ciro:</b> ${formatPrice(revenue)}`,
  ]
  if (testSkipped > 0) {
    lines.push(`<i>Test siparişi hariç: ${testSkipped}</i>`)
  }
  await sendTelegramMessage(lines.join('\n'), { chatId: String(chatId) })
}
