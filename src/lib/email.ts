// ═══════════════════════════════════════════════════════════════
// E-posta gönderim altyapısı — Resend
// ─ Server-only. RESEND_API_KEY env'i set değilse no-op (sessiz).
// ─ Sipariş onayı, status güncelleme bildirimleri için.
// ═══════════════════════════════════════════════════════════════

import type { Order, OrderItem } from '@/types'
import { formatPrice } from '@/types'
import { getBrandConfig } from '@/lib/brand/config'
import { SITE_EMAILS } from '@/lib/site-contact'
import type { BankInfo } from './site-settings'

interface EmailResult {
  ok: boolean
  id?: string
  error?: string
}

interface EmailConfig {
  apiKey: string
  fromAddress: string
  fromName: string
  replyTo?: string
}

function getConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const fromAddress = process.env.RESEND_FROM_EMAIL?.trim() || SITE_EMAILS.siparis
  const fromName = process.env.RESEND_FROM_NAME?.trim() || 'Dr. Şenol Shop'
  const replyTo = process.env.RESEND_REPLY_TO?.trim() || SITE_EMAILS.hello
  if (!apiKey) return null
  return { apiKey, fromAddress, fromName, replyTo }
}

export function isEmailConfigured(): boolean {
  return getConfig() !== null
}

export interface EmailAttachment {
  filename: string
  /** Base64 içerik (Resend attachments.content) */
  content: string
}

/** Düşük seviye Resend API çağrısı */
async function sendEmail(input: {
  to: string
  subject: string
  html: string
  text?: string
  fromName?: string
  attachments?: EmailAttachment[]
}): Promise<EmailResult> {
  const cfg = getConfig()
  if (!cfg) {
    console.warn('[email] RESEND_API_KEY eksik, mail gönderilmedi')
    return { ok: false, error: 'not_configured' }
  }

  const fromName = input.fromName?.trim() || cfg.fromName

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${fromName} <${cfg.fromAddress}>`,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        reply_to: cfg.replyTo,
        ...(input.attachments?.length ? { attachments: input.attachments } : {}),
      }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      console.error('[email] resend hatası:', data)
      return { ok: false, error: data?.message ?? 'send_failed' }
    }
    return { ok: true, id: data?.id }
  } catch (err) {
    console.error('[email] network hatası:', err)
    return { ok: false, error: 'network' }
  }
}

// ─── HTML şablonu yardımcıları ──────────────────────────────────

function escapeHtml(s: string | null | undefined): string {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function emailLayout(opts: {
  preheader?: string
  title: string
  intro?: string
  bodyHtml: string
  cta?: { label: string; url: string }
}): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0; padding:0; background-color:#F4F0E8; font-family: Georgia, 'Times New Roman', serif; color:#1A1714;">

${opts.preheader ? `<div style="display:none; max-height:0; overflow:hidden; visibility:hidden; mso-hide:all; font-size:1px; line-height:1px;">${escapeHtml(opts.preheader)}</div>` : ''}

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F4F0E8;">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px; width:100%; background-color:#FFFFFF; border:1px solid #E0D8C7;">

        <!-- Header -->
        <tr>
          <td style="padding:32px 40px 24px; border-bottom:1px solid #E0D8C7;">
            <p style="margin:0 0 6px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">DR. ŞENOL</p>
            <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:9px; letter-spacing:0.22em; color:#6B6258; text-transform:uppercase;">THE HONEY SCIENTIST · EST. 1985</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px 24px;">
            <h1 style="margin:0 0 16px; font-family:Georgia, 'Times New Roman', serif; font-size:28px; font-weight:500; line-height:1.2; color:#1A1714; letter-spacing:-0.01em;">${escapeHtml(opts.title)}</h1>
            ${opts.intro ? `<p style="margin:0 0 24px; font-size:15px; line-height:1.65; color:#6B6258;">${escapeHtml(opts.intro)}</p>` : ''}

            ${opts.bodyHtml}

            ${opts.cta ? `
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:32px 0 0;">
              <tr>
                <td style="background-color:#C9A961; padding:14px 28px;">
                  <a href="${escapeHtml(opts.cta.url)}" style="display:inline-block; font-family:Menlo, Consolas, monospace; font-size:11px; letter-spacing:0.28em; color:#15110D; text-decoration:none; text-transform:uppercase;">${escapeHtml(opts.cta.label)} &rarr;</a>
                </td>
              </tr>
            </table>` : ''}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:24px 40px 32px; border-top:1px solid #E0D8C7; background-color:#FAFAF7;">
            <p style="margin:0 0 8px; font-family:Menlo, Consolas, monospace; font-size:9.5px; letter-spacing:0.22em; color:#6B6258; text-transform:uppercase;">SAITABAT KÖYÜ · BURSA</p>
            <p style="margin:0; font-size:12px; color:#9B9285;">
              Bu e-posta sipariş&nbsp;kayıtlarınıza ulaşmanız için gönderildi.
              <br>
              Soru için: <a href="mailto:${SITE_EMAILS.hello}" style="color:#9C7C3C; text-decoration:none;">${SITE_EMAILS.hello}</a>
            </p>
          </td>
        </tr>

      </table>

      <p style="margin:16px 0 0; font-family:Menlo, Consolas, monospace; font-size:9.5px; letter-spacing:0.22em; color:#9B9285; text-transform:uppercase;">DRSENOL.SHOP</p>
    </td>
  </tr>
</table>
</body>
</html>`
}

function orderItemsTable(items: OrderItem[]): string {
  const rows = items
    .map((it) => {
      const variantLine = it.variant_label
        ? `<br><span style="font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.18em; color:#9B9285; text-transform:uppercase;">${escapeHtml(it.variant_label)}</span>`
        : ''
      return `
      <tr>
        <td style="padding:14px 0; border-bottom:1px solid #EDE9DE; vertical-align:top;">
          <p style="margin:0; font-family:Georgia, serif; font-size:15px; color:#1A1714; font-weight:500;">${escapeHtml(it.product_name)}${variantLine}</p>
          <p style="margin:6px 0 0; font-family:Menlo, Consolas, monospace; font-size:11px; color:#6B6258;">${it.quantity} × ${formatPrice(Number(it.unit_price))}</p>
        </td>
        <td style="padding:14px 0; border-bottom:1px solid #EDE9DE; text-align:right; vertical-align:top; font-family:Georgia, serif; font-size:16px; color:#1A1714; font-weight:500;">
          ${formatPrice(Number(it.subtotal))}
        </td>
      </tr>`
    })
    .join('')

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 16px;">${rows}</table>`
}

function totalsBlock(order: Order): string {
  const subtotal = Number(order.subtotal)
  const tax = Number(order.tax_amount ?? 0)
  const shipping = Number(order.shipping_cost ?? 0)
  const total = Number(order.total_amount)
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
    <tr><td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:11px; color:#6B6258;">Ara Toplam</td>
        <td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:11px; color:#6B6258; text-align:right;">${formatPrice(subtotal)}</td></tr>
    <tr><td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:10px; color:#9B9285;">· içerisinde KDV</td>
        <td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:10px; color:#9B9285; text-align:right;">${formatPrice(tax)}</td></tr>
    <tr><td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:11px; color:#6B6258;">Kargo</td>
        <td style="padding:4px 0; font-family:Menlo, Consolas, monospace; font-size:11px; text-align:right; color:${shipping > 0 ? '#6B6258' : '#4F7A2A'};">${shipping > 0 ? formatPrice(shipping) : 'Ücretsiz'}</td></tr>
    <tr><td colspan="2" style="padding:8px 0 0; border-top:1px solid #D4CFC0;"></td></tr>
    <tr>
      <td style="padding:10px 0 0; font-family:Menlo, Consolas, monospace; font-size:11px; letter-spacing:0.22em; color:#1A1714; text-transform:uppercase;">Toplam</td>
      <td style="padding:10px 0 0; font-family:Georgia, serif; font-size:22px; color:#9C7C3C; font-weight:500; text-align:right;">${formatPrice(total)}</td>
    </tr>
  </table>`
}

function bankInfoBlock(bank: BankInfo, orderNumber: string, total: number): string {
  if (!bank.bank_name && !bank.iban) return ''
  const ibanFormatted = bank.iban ? bank.iban.replace(/(.{4})/g, '$1 ').trim() : ''
  return `
  <div style="margin:24px 0 0; padding:20px; background-color:#FAFAF7; border:1px solid rgba(201,169,97,0.3);">
    <p style="margin:0 0 12px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Banka Bilgileri (Havale/EFT)</p>
    <p style="margin:0 0 16px; font-size:13px; line-height:1.6; color:#6B6258;">
      Aşağıdaki hesaba <strong style="color:#1A1714;">${formatPrice(total)}</strong> tutarında havale/EFT yapın.<br>
      Açıklamaya <strong style="color:#9C7C3C;">${escapeHtml(orderNumber)}</strong> yazmayı unutmayın.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-top:1px solid #E0D8C7; padding-top:12px;">
      ${bank.bank_name ? `<tr><td style="padding:6px 0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.22em; color:#9B9285; text-transform:uppercase;">Banka</td>
        <td style="padding:6px 0; font-size:13px; color:#1A1714; text-align:right;">${escapeHtml(bank.bank_name)}</td></tr>` : ''}
      ${bank.account_holder ? `<tr><td style="padding:6px 0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.22em; color:#9B9285; text-transform:uppercase;">Hesap Sahibi</td>
        <td style="padding:6px 0; font-size:13px; color:#1A1714; text-align:right;">${escapeHtml(bank.account_holder)}</td></tr>` : ''}
      ${ibanFormatted ? `<tr><td style="padding:6px 0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.22em; color:#9B9285; text-transform:uppercase; vertical-align:top;">IBAN</td>
        <td style="padding:6px 0; font-family:Menlo, Consolas, monospace; font-size:12px; color:#1A1714; text-align:right; word-break:break-all;">${escapeHtml(ibanFormatted)}</td></tr>` : ''}
    </table>
  </div>`
}

function shippingAddressBlock(order: Order): string {
  const ship = order.shipping_address as Record<string, string> | null
  if (!ship) return ''
  return `
  <div style="margin:24px 0 0; padding:20px; background-color:#FAFAF7; border:1px solid #E0D8C7;">
    <p style="margin:0 0 12px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Teslimat Adresi</p>
    <p style="margin:0; font-size:14px; line-height:1.7; color:#1A1714;">
      <strong>${escapeHtml(ship.full_name)}</strong><br>
      ${escapeHtml(ship.address_line1)}${ship.address_line2 ? `, ${escapeHtml(ship.address_line2)}` : ''}<br>
      ${escapeHtml(ship.district)}, ${escapeHtml(ship.city)}${ship.postal_code ? ` ${escapeHtml(ship.postal_code)}` : ''}<br>
      <span style="font-family:Menlo, Consolas, monospace; font-size:12px; color:#6B6258;">${escapeHtml(ship.phone)}</span>
    </p>
  </div>`
}

// ─── Public API ─────────────────────────────────────────────────

export interface OrderConfirmationInput {
  order: Order
  items: OrderItem[]
  bankInfo: BankInfo | null
  siteUrl?: string
}

/** Önizleme ve gönderim için aynı HTML */
export function buildOrderConfirmationHtml(input: OrderConfirmationInput): { html: string; subject: string; text: string } {
  const { order, items, bankInfo } = input
  const siteUrl = (input.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'https://drsenol.shop').replace(/\/$/, '')
  const orderUrl = `${siteUrl}/siparis/${order.order_number}`
  const trackUrl = `${siteUrl}/siparis-takibi?order=${encodeURIComponent(order.order_number)}&email=${encodeURIComponent(order.customer_email)}`

  const isBankTransfer = order.payment_method === 'bank_transfer'

  const body = `
    <div style="margin:0 0 24px; padding:16px 20px; background-color:#FAFAF7; border-left:3px solid #C9A961;">
      <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Sipariş No</p>
      <p style="margin:6px 0 0; font-family:Menlo, Consolas, monospace; font-size:18px; color:#1A1714; letter-spacing:0.05em; font-weight:500;">${escapeHtml(order.order_number)}</p>
    </div>

    <p style="margin:0 0 12px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Ürünler</p>
    ${orderItemsTable(items)}

    ${totalsBlock(order)}

    ${isBankTransfer && bankInfo ? bankInfoBlock(bankInfo, order.order_number, Number(order.total_amount)) : ''}

    ${shippingAddressBlock(order)}

    <p style="margin:32px 0 0; font-size:13px; line-height:1.7; color:#6B6258;">
      Siparişinizi <a href="${escapeHtml(trackUrl)}" style="color:#9C7C3C;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}/siparis-takibi</a> sayfasından her zaman takip edebilirsiniz.
    </p>`

  const html = emailLayout({
    preheader: `Sipariş ${order.order_number} alındı — ${formatPrice(Number(order.total_amount))}`,
    title: 'Siparişinizi aldık.',
    intro: `Merhaba ${order.customer_name.split(' ')[0]}, siparişiniz için teşekkür ederiz. Aşağıda sipariş özetiniz yer alıyor.`,
    bodyHtml: body,
    cta: { label: 'Siparişi Görüntüle', url: orderUrl },
  })

  const text = [
    `Dr. Şenol — Sipariş Onayı`,
    ``,
    `Sipariş No: ${order.order_number}`,
    `Toplam: ${formatPrice(Number(order.total_amount))}`,
    ``,
    `Takip: ${trackUrl}`,
  ].join('\n')

  const subject = `Siparişiniz alındı — ${order.order_number}`
  return { html, subject, text }
}

export async function sendOrderConfirmation(input: OrderConfirmationInput): Promise<EmailResult> {
  const { order } = input
  const { html, subject, text } = buildOrderConfirmationHtml(input)
  return sendEmail({
    to: order.customer_email,
    subject,
    html,
    text,
  })
}

export interface OrderStatusUpdateInput {
  order: Order
  newStatus: Order['status']
  trackingNumber?: string | null
  siteUrl?: string
}

const STATUS_COPY: Record<string, { title: string; intro: string; cta: string }> = {
  paid: {
    title: 'Ödemeniz onaylandı.',
    intro: 'Havalenizi aldık, sipariş hazırlığa girdi.',
    cta: 'Siparişi Görüntüle',
  },
  preparing: {
    title: 'Siparişiniz hazırlanıyor.',
    intro: 'Ürünleriniz özenle paketleniyor.',
    cta: 'Siparişi Görüntüle',
  },
  shipped: {
    title: 'Siparişiniz yola çıktı.',
    intro: 'Anlaşmalı kargoya teslim ettik, yakında elinize ulaşır.',
    cta: 'Kargoyu Takip Et',
  },
  delivered: {
    title: 'Siparişiniz teslim edildi.',
    intro: 'Afiyetle kullanın. Geri bildiriminiz bizim için değerli.',
    cta: 'İletişime Geç',
  },
  cancelled: {
    title: 'Siparişiniz iptal edildi.',
    intro: 'Soru için bizimle iletişime geçebilirsiniz.',
    cta: 'İletişim',
  },
}

// ─── Ödeme hatırlatma (pending sipariş) ─────────────────────────
export interface PaymentReminderInput {
  order: Order
  bankInfo: BankInfo | null
  attempt: number      // 1, 2, ...
  siteUrl?: string
}

export function buildPaymentReminderHtml(input: PaymentReminderInput): { html: string; subject: string } {
  const { order, bankInfo, attempt } = input
  const siteUrl = (input.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'https://drsenol.shop').replace(/\/$/, '')
  const orderUrl = `${siteUrl}/siparis/${order.order_number}`
  const paytrUrl = `${siteUrl}/odeme/paytr/${order.order_number}`

  const isBankTransfer = order.payment_method === 'bank_transfer'
  const isPaytr = order.payment_method === 'paytr'

  // PayTR ile farklı içerik: IBAN yerine kart ile ödeme CTA'sı
  const intro = isPaytr
    ? (attempt === 1
      ? 'Sipariş kaydınızı aldık ancak ödemenizi henüz tamamlamadınız. Aşağıdaki bağlantıdan kart ile ödemenizi gerçekleştirebilirsiniz.'
      : 'Sipariş kaydınız hâlâ ödeme bekliyor. Kart ile ödemenizi tamamlamak için aşağıdaki bağlantıyı kullanabilirsiniz; tamamlayamayacaksanız siparişi iptal edebilirsiniz.')
    : (attempt === 1
      ? 'Sipariş kaydınızı aldık ancak ödemenizi henüz göremedik. Aşağıdaki bilgilerle ödemenizi tamamlayabilirsiniz.'
      : 'Sipariş kaydınız hâlâ bekliyor. Ödemenizi tamamlamak için bilgiler aşağıdadır. Tamamlayamıyorsanız siparişi iptal edebilirsiniz.')

  const paytrBlock = isPaytr
    ? `
    <div style="margin:24px 0 0; padding:20px; background-color:#FAFAF7; border:1px solid rgba(201,169,97,0.3);">
      <p style="margin:0 0 12px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Kart ile Ödeme</p>
      <p style="margin:0 0 16px; font-size:13px; line-height:1.7; color:#6B6258;">
        <strong style="color:#1A1714;">${formatPrice(Number(order.total_amount))}</strong> tutarındaki ödemenizi güvenli ödeme sayfamızdan tamamlayabilirsiniz.
      </p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="background-color:#C9A961; padding:12px 24px;">
            <a href="${escapeHtml(paytrUrl)}" style="display:inline-block; font-family:Menlo, Consolas, monospace; font-size:11px; letter-spacing:0.28em; color:#15110D; text-decoration:none; text-transform:uppercase;">Kart ile Öde &rarr;</a>
          </td>
        </tr>
      </table>
    </div>`
    : ''

  const body = `
    <div style="margin:0 0 24px; padding:16px 20px; background-color:#FAFAF7; border-left:3px solid #C9A961;">
      <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Sipariş No</p>
      <p style="margin:6px 0 0; font-family:Menlo, Consolas, monospace; font-size:18px; color:#1A1714; letter-spacing:0.05em; font-weight:500;">${escapeHtml(order.order_number)}</p>
      <p style="margin:6px 0 0; font-size:14px; color:#1A1714;">Tutar: <strong>${escapeHtml(formatPrice(Number(order.total_amount)))}</strong></p>
    </div>
    ${isBankTransfer && bankInfo ? bankInfoBlock(bankInfo, order.order_number, Number(order.total_amount)) : ''}
    ${paytrBlock}
    <p style="margin:24px 0 0; font-size:13px; line-height:1.7; color:#6B6258;">
      Ödemenizi gerçekleştiremeyecekseniz <a href="${escapeHtml(orderUrl)}" style="color:#9C7C3C;">sipariş sayfanızdan</a> siparişi iptal edebilirsiniz.
    </p>`

  const ctaLabel = isPaytr ? 'Kart ile Öde' : 'Siparişi Görüntüle'
  const ctaUrl = isPaytr ? paytrUrl : orderUrl

  const html = emailLayout({
    preheader: `Sipariş ${order.order_number} için ödeme bekleniyor`,
    title: 'Ödemenizi bekliyoruz.',
    intro,
    bodyHtml: body,
    cta: { label: ctaLabel, url: ctaUrl },
  })

  const subject = `Ödeme hatırlatması — ${order.order_number}`
  return { html, subject }
}

export async function sendPaymentReminder(input: PaymentReminderInput): Promise<EmailResult> {
  const { order } = input
  const { html, subject } = buildPaymentReminderHtml(input)
  return sendEmail({
    to: order.customer_email,
    subject,
    html,
  })
}

export function buildOrderStatusUpdateHtml(input: OrderStatusUpdateInput): { html: string; subject: string } | null {
  const copy = STATUS_COPY[input.newStatus]
  if (!copy) return null

  const siteUrl = (input.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'https://drsenol.shop').replace(/\/$/, '')
  const orderUrl = `${siteUrl}/siparis-takibi?order=${encodeURIComponent(input.order.order_number)}&email=${encodeURIComponent(input.order.customer_email)}`

  const trackingBlock = input.trackingNumber
    ? `
    <div style="margin:16px 0 0; padding:14px 18px; background-color:rgba(201,169,97,0.08); border:1px solid rgba(201,169,97,0.3);">
      <p style="margin:0 0 4px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.22em; color:#9C7C3C; text-transform:uppercase;">Kargo Takip No</p>
      <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:14px; color:#1A1714; letter-spacing:0.05em; word-break:break-all;">${escapeHtml(input.trackingNumber)}</p>
    </div>`
    : ''

  const body = `
    <div style="margin:0 0 24px; padding:16px 20px; background-color:#FAFAF7; border-left:3px solid #C9A961;">
      <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:#9C7C3C; text-transform:uppercase;">Sipariş No</p>
      <p style="margin:6px 0 0; font-family:Menlo, Consolas, monospace; font-size:18px; color:#1A1714; letter-spacing:0.05em; font-weight:500;">${escapeHtml(input.order.order_number)}</p>
    </div>
    ${trackingBlock}`

  const html = emailLayout({
    preheader: copy.title,
    title: copy.title,
    intro: copy.intro,
    bodyHtml: body,
    cta: { label: copy.cta, url: orderUrl },
  })

  const subject = `${copy.title} — ${input.order.order_number}`
  return { html, subject }
}

export async function sendOrderStatusUpdate(input: OrderStatusUpdateInput): Promise<EmailResult> {
  const built = buildOrderStatusUpdateHtml(input)
  if (!built) return { ok: false, error: 'no_template' }

  return sendEmail({
    to: input.order.customer_email,
    subject: built.subject,
    html: built.html,
  })
}

// ─── E-fatura e-postası ──────────────────────────────────────────

const DRSENOL_BRAND = getBrandConfig('drsenol')

function invoiceEmailLayout(opts: {
  title: string
  intro: string
  bodyHtml: string
  preheader?: string
}): string {
  const gold = DRSENOL_BRAND.palette.champagneGold
  const ink = DRSENOL_BRAND.palette.nightNavy
  const contact = SITE_EMAILS.hello

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0; padding:0; background-color:#F4F0E8; font-family: Georgia, 'Times New Roman', serif; color:${escapeHtml(ink)};">
${opts.preheader ? `<div style="display:none; max-height:0; overflow:hidden;">${escapeHtml(opts.preheader)}</div>` : ''}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F4F0E8;">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px; width:100%; background-color:#FFFFFF; border:1px solid #E0D8C7;">
        <tr>
          <td style="padding:32px 40px 24px; border-bottom:1px solid #E0D8C7;">
            <p style="margin:0 0 6px; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:${escapeHtml(gold)}; text-transform:uppercase;">DR. ŞENOL SHOP</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px 24px;">
            <h1 style="margin:0 0 16px; font-size:26px; font-weight:500; line-height:1.2; color:${escapeHtml(ink)};">${escapeHtml(opts.title)}</h1>
            <p style="margin:0 0 24px; font-size:15px; line-height:1.65; color:#6B6258;">${escapeHtml(opts.intro)}</p>
            ${opts.bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:24px 40px 32px; border-top:1px solid #E0D8C7; background-color:#FAFAF7;">
            <p style="margin:0; font-size:12px; color:#9B9285;">
              Sorularınız için: <a href="mailto:${escapeHtml(contact)}" style="color:${escapeHtml(gold)}; text-decoration:none;">${escapeHtml(contact)}</a>
            </p>
          </td>
        </tr>
      </table>
      <p style="margin:16px 0 0; font-family:Menlo, Consolas, monospace; font-size:9.5px; letter-spacing:0.22em; color:#9B9285; text-transform:uppercase;">DRSENOL.SHOP</p>
    </td>
  </tr>
</table>
</body>
</html>`
}

export interface OrderInvoiceEmailInput {
  order: Order
  attachmentFilename: string
  attachmentBase64: string
}

export function buildOrderInvoiceEmail(input: OrderInvoiceEmailInput): {
  html: string
  subject: string
  text: string
  fromName: string
} {
  const { order } = input
  const firstName = order.customer_name.split(' ')[0] || order.customer_name
  const gold = DRSENOL_BRAND.palette.champagneGold

  const body = `
    <div style="margin:0 0 20px; padding:16px 20px; background-color:#FAFAF7; border-left:3px solid ${escapeHtml(gold)};">
      <p style="margin:0; font-family:Menlo, Consolas, monospace; font-size:10px; letter-spacing:0.3em; color:${escapeHtml(gold)}; text-transform:uppercase;">Sipariş No</p>
      <p style="margin:6px 0 0; font-family:Menlo, Consolas, monospace; font-size:18px; color:#1A1714;">${escapeHtml(order.order_number)}</p>
    </div>
    <p style="margin:0; font-size:14px; line-height:1.7; color:#6B6258;">
      E-faturanız bu e-postanın ekinde yer almaktadır.
    </p>`

  const html = invoiceEmailLayout({
    preheader: `${order.order_number} siparişiniz için e-fatura`,
    title: 'E-faturanız hazır.',
    intro: `Merhaba ${firstName}, Dr. Şenol Shop siparişiniz için e-faturanızı ekte iletiyoruz.`,
    bodyHtml: body,
  })

  const subject = `E-faturanız — ${order.order_number} · Dr. Şenol Shop`
  const text = [
    'Dr. Şenol Shop',
    '',
    `Merhaba ${firstName},`,
    `Sipariş No: ${order.order_number}`,
    'E-fatura bu e-postanın ekinde gönderilmiştir.',
    '',
    `İletişim: ${SITE_EMAILS.hello}`,
  ].join('\n')

  return { html, subject, text, fromName: 'Dr. Şenol Shop' }
}

/** Admin test gönderimi — önizleme HTML’ini Resend ile iletir */
export async function sendPreviewEmail(input: {
  to: string
  subject: string
  html: string
  text?: string
}): Promise<EmailResult> {
  return sendEmail({
    to: input.to,
    subject: `[Test] ${input.subject}`,
    html: input.html,
    text: input.text,
  })
}

export async function sendOrderInvoiceEmail(input: OrderInvoiceEmailInput): Promise<EmailResult> {
  const { order } = input
  const built = buildOrderInvoiceEmail(input)
  return sendEmail({
    to: order.customer_email,
    subject: built.subject,
    html: built.html,
    text: built.text,
    fromName: built.fromName,
    attachments: [
      {
        filename: input.attachmentFilename,
        content: input.attachmentBase64,
      },
    ],
  })
}

/** Resend yapılandırması yokken admin için Türkçe mesaj */
export function emailNotConfiguredMessage(): string {
  return 'E-posta gönderimi yapılandırılmamış (RESEND_API_KEY eksik). Fatura yüklendi ancak müşteriye iletilemedi.'
}

export function emailSendFailedMessage(detail?: string): string {
  const base = 'Fatura depolandı ancak e-posta gönderilemedi.'
  return detail ? `${base} (${detail})` : base
}
