// ═══════════════════════════════════════════════════════════════
// E-posta gönderim altyapısı — Resend
// ─ Server-only. RESEND_API_KEY env'i set değilse no-op (sessiz).
// ─ Sipariş onayı, status güncelleme bildirimleri için.
// ═══════════════════════════════════════════════════════════════

import type { Order, OrderItem } from '@/types'
import { formatPrice } from '@/types'
import { getBrandConfig } from '@/lib/brand/config'
import { SITE_EMAILS } from '@/lib/site-contact'
import {
  EMAIL_THEME,
  emailCtaButton,
  emailInfoBox,
  emailIntroHtml,
  emailShell,
  emailTitle,
  emailTransactionalFooterNote,
  escapeEmailHtml,
} from '@/lib/email-theme'
import type { BankInfo } from './site-settings'
import { recordCustomerEmailLog } from '@/lib/customer-email-log'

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

export interface SendEmailLogMeta {
  templateKey: string
  orderNumber?: string | null
}

function scheduleCustomerEmailLog(
  input: {
    to: string
    subject: string
    html: string
    attachments?: EmailAttachment[]
    log?: SendEmailLogMeta
  },
  result: EmailResult,
): void {
  if (!input.log) return
  const status = result.ok ? 'sent' : 'failed'
  const attachmentNames =
    input.attachments?.map((a) => a.filename).filter((name): name is string => Boolean(name?.trim())) ?? []
  void recordCustomerEmailLog({
    recipientEmail: input.to,
    subject: input.subject,
    htmlBody: input.html,
    templateKey: input.log.templateKey,
    orderNumber: input.log.orderNumber,
    providerMessageId: result.id ?? null,
    status,
    errorMessage: result.ok ? null : result.error ?? 'send_failed',
    attachmentNames,
  })
}

/** Düşük seviye Resend API çağrısı */
async function sendEmail(input: {
  to: string
  subject: string
  html: string
  text?: string
  fromName?: string
  attachments?: EmailAttachment[]
  log?: SendEmailLogMeta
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
      const result = { ok: false as const, error: data?.message ?? 'send_failed' }
      scheduleCustomerEmailLog(input, result)
      return result
    }
    const result = { ok: true as const, id: data?.id }
    scheduleCustomerEmailLog(input, result)
    return result
  } catch (err) {
    console.error('[email] network hatası:', err)
    const result = { ok: false as const, error: 'network' }
    scheduleCustomerEmailLog(input, result)
    return result
  }
}

// ─── HTML şablonu yardımcıları ──────────────────────────────────

function transactionalLayout(opts: {
  preheader?: string
  title: string
  intro?: string
  bodyHtml: string
  cta?: { label: string; url: string }
}): string {
  const introBlock = opts.intro
    ? emailIntroHtml(escapeEmailHtml(opts.intro))
    : ''
  const ctaBlock = opts.cta ? emailCtaButton(opts.cta.label, opts.cta.url) : ''
  return emailShell({
    title: opts.title,
    preheader: opts.preheader,
    footerNoteHtml: emailTransactionalFooterNote(),
    bodyHtml: `
            ${emailTitle(opts.title)}
            ${introBlock}
            ${opts.bodyHtml}
            ${ctaBlock}
    `,
  })
}

function orderNumberBox(orderNumber: string, extraLine?: string): string {
  const t = EMAIL_THEME
  return emailInfoBox(`
      <p style="margin:0; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">Sipariş No</p>
      <p style="margin:6px 0 0; font-family:${t.fontMono}; font-size:18px; color:${t.text}; letter-spacing:0.04em; font-weight:500;">${escapeEmailHtml(orderNumber)}</p>
      ${extraLine ?? ''}
    `)
}

function orderItemsTable(items: OrderItem[]): string {
  const t = EMAIL_THEME
  const rows = items
    .map((it) => {
      const variantLine = it.variant_label
        ? `<br><span style="font-family:${t.fontUi}; font-size:10px; letter-spacing:0.12em; color:${t.textFaint}; text-transform:uppercase;">${escapeEmailHtml(it.variant_label)}</span>`
        : ''
      return `
      <tr>
        <td style="padding:14px 0; border-bottom:1px solid ${t.outline}; vertical-align:top;">
          <p style="margin:0; font-family:${t.fontDisplay}; font-size:15px; color:${t.text}; font-weight:500;">${escapeEmailHtml(it.product_name)}${variantLine}</p>
          <p style="margin:6px 0 0; font-family:${t.fontUi}; font-size:12px; color:${t.textMuted};">${it.quantity} × ${formatPrice(Number(it.unit_price))}</p>
        </td>
        <td style="padding:14px 0; border-bottom:1px solid ${t.outline}; text-align:right; vertical-align:top; font-family:${t.fontDisplay}; font-size:16px; color:${t.text}; font-weight:500;">
          ${formatPrice(Number(it.subtotal))}
        </td>
      </tr>`
    })
    .join('')

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 16px;">${rows}</table>`
}

function totalsBlock(order: Order): string {
  const t = EMAIL_THEME
  const subtotal = Number(order.subtotal)
  const tax = Number(order.tax_amount ?? 0)
  const shipping = Number(order.shipping_cost ?? 0)
  const total = Number(order.total_amount)
  return `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
    <tr><td style="padding:4px 0; font-family:${t.fontUi}; font-size:12px; color:${t.textMuted};">Ara Toplam</td>
        <td style="padding:4px 0; font-family:${t.fontUi}; font-size:12px; color:${t.textMuted}; text-align:right;">${formatPrice(subtotal)}</td></tr>
    <tr><td style="padding:4px 0; font-family:${t.fontUi}; font-size:11px; color:${t.textFaint};">· içerisinde KDV</td>
        <td style="padding:4px 0; font-family:${t.fontUi}; font-size:11px; color:${t.textFaint}; text-align:right;">${formatPrice(tax)}</td></tr>
    <tr><td style="padding:4px 0; font-family:${t.fontUi}; font-size:12px; color:${t.textMuted};">Kargo</td>
        <td style="padding:4px 0; font-family:${t.fontUi}; font-size:12px; text-align:right; color:${shipping > 0 ? t.textMuted : t.success};">${shipping > 0 ? formatPrice(shipping) : 'Ücretsiz'}</td></tr>
    <tr><td colspan="2" style="padding:8px 0 0; border-top:1px solid ${t.outline};"></td></tr>
    <tr>
      <td style="padding:10px 0 0; font-family:${t.fontUi}; font-size:11px; font-weight:600; letter-spacing:0.14em; color:${t.text}; text-transform:uppercase;">Toplam</td>
      <td style="padding:10px 0 0; font-family:${t.fontDisplay}; font-size:22px; color:${t.accentDeep}; font-weight:500; text-align:right;">${formatPrice(total)}</td>
    </tr>
  </table>`
}

function bankInfoBlock(bank: BankInfo, orderNumber: string, total: number): string {
  const t = EMAIL_THEME
  if (!bank.bank_name && !bank.iban) return ''
  const ibanFormatted = bank.iban ? bank.iban.replace(/(.{4})/g, '$1 ').trim() : ''
  return emailInfoBox(`
    <p style="margin:0 0 12px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">Banka Bilgileri (Havale/EFT)</p>
    <p style="margin:0 0 16px; font-family:${t.fontUi}; font-size:13px; line-height:1.6; color:${t.textMuted};">
      Aşağıdaki hesaba <strong style="color:${t.text};">${formatPrice(total)}</strong> tutarında havale/EFT yapın.<br>
      Açıklamaya <strong style="color:${t.accentDeep};">${escapeEmailHtml(orderNumber)}</strong> yazmayı unutmayın.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-top:1px solid ${t.outline};">
      ${bank.bank_name ? `<tr><td style="padding:8px 0 4px; font-family:${t.fontUi}; font-size:10px; letter-spacing:0.12em; color:${t.textFaint}; text-transform:uppercase;">Banka</td>
        <td style="padding:8px 0 4px; font-family:${t.fontUi}; font-size:13px; color:${t.text}; text-align:right;">${escapeEmailHtml(bank.bank_name)}</td></tr>` : ''}
      ${bank.account_holder ? `<tr><td style="padding:6px 0; font-family:${t.fontUi}; font-size:10px; letter-spacing:0.12em; color:${t.textFaint}; text-transform:uppercase;">Hesap Sahibi</td>
        <td style="padding:6px 0; font-family:${t.fontUi}; font-size:13px; color:${t.text}; text-align:right;">${escapeEmailHtml(bank.account_holder)}</td></tr>` : ''}
      ${ibanFormatted ? `<tr><td style="padding:6px 0; font-family:${t.fontUi}; font-size:10px; letter-spacing:0.12em; color:${t.textFaint}; text-transform:uppercase; vertical-align:top;">IBAN</td>
        <td style="padding:6px 0; font-family:${t.fontMono}; font-size:12px; color:${t.text}; text-align:right; word-break:break-all;">${escapeEmailHtml(ibanFormatted)}</td></tr>` : ''}
    </table>
  `)
}

function shippingAddressBlock(order: Order): string {
  const t = EMAIL_THEME
  const ship = order.shipping_address as Record<string, string> | null
  if (!ship) return ''
  return emailInfoBox(`
    <p style="margin:0 0 12px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">Teslimat Adresi</p>
    <p style="margin:0; font-family:${t.fontUi}; font-size:14px; line-height:1.7; color:${t.text};">
      <strong>${escapeEmailHtml(ship.full_name)}</strong><br>
      ${escapeEmailHtml(ship.address_line1)}${ship.address_line2 ? `, ${escapeEmailHtml(ship.address_line2)}` : ''}<br>
      ${escapeEmailHtml(ship.district)}, ${escapeEmailHtml(ship.city)}${ship.postal_code ? ` ${escapeEmailHtml(ship.postal_code)}` : ''}<br>
      <span style="font-family:${t.fontMono}; font-size:12px; color:${t.textMuted};">${escapeEmailHtml(ship.phone)}</span>
    </p>
  `, false)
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

  const t = EMAIL_THEME
  const body = `
    ${orderNumberBox(order.order_number)}

    <p style="margin:0 0 12px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">Ürünler</p>
    ${orderItemsTable(items)}

    ${totalsBlock(order)}

    ${isBankTransfer && bankInfo ? bankInfoBlock(bankInfo, order.order_number, Number(order.total_amount)) : ''}

    ${shippingAddressBlock(order)}

    <p style="margin:32px 0 0; font-family:${t.fontUi}; font-size:13px; line-height:1.7; color:${t.textMuted};">
      Siparişinizi <a href="${escapeEmailHtml(trackUrl)}" style="color:${t.accentDeep}; text-decoration:underline;">${escapeEmailHtml(siteUrl.replace(/^https?:\/\//, ''))}/siparis-takibi</a> sayfasından her zaman takip edebilirsiniz.
    </p>`

  const html = transactionalLayout({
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
    log: { templateKey: 'order_confirmed', orderNumber: order.order_number },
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

  const t = EMAIL_THEME
  const paytrBlock = isPaytr
    ? emailInfoBox(`
      <p style="margin:0 0 12px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">Kart ile Ödeme</p>
      <p style="margin:0 0 16px; font-family:${t.fontUi}; font-size:13px; line-height:1.7; color:${t.textMuted};">
        <strong style="color:${t.text};">${formatPrice(Number(order.total_amount))}</strong> tutarındaki ödemenizi güvenli ödeme sayfamızdan tamamlayabilirsiniz.
      </p>
      ${emailCtaButton('Kart ile Öde', paytrUrl)}
    `)
    : ''

  const amountLine = `<p style="margin:6px 0 0; font-family:${t.fontUi}; font-size:14px; color:${t.text};">Tutar: <strong>${escapeEmailHtml(formatPrice(Number(order.total_amount)))}</strong></p>`
  const body = `
    ${orderNumberBox(order.order_number, amountLine)}
    ${isBankTransfer && bankInfo ? bankInfoBlock(bankInfo, order.order_number, Number(order.total_amount)) : ''}
    ${paytrBlock}
    <p style="margin:24px 0 0; font-family:${t.fontUi}; font-size:13px; line-height:1.7; color:${t.textMuted};">
      Ödemenizi gerçekleştiremeyecekseniz <a href="${escapeEmailHtml(orderUrl)}" style="color:${t.accentDeep}; text-decoration:underline;">sipariş sayfanızdan</a> siparişi iptal edebilirsiniz.
    </p>`

  const ctaLabel = isPaytr ? 'Kart ile Öde' : 'Siparişi Görüntüle'
  const ctaUrl = isPaytr ? paytrUrl : orderUrl

  const html = transactionalLayout({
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
    log: { templateKey: 'payment_reminder', orderNumber: order.order_number },
  })
}

export function buildOrderStatusUpdateHtml(input: OrderStatusUpdateInput): { html: string; subject: string } | null {
  const copy = STATUS_COPY[input.newStatus]
  if (!copy) return null

  const siteUrl = (input.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'https://drsenol.shop').replace(/\/$/, '')
  const orderUrl = `${siteUrl}/siparis-takibi?order=${encodeURIComponent(input.order.order_number)}&email=${encodeURIComponent(input.order.customer_email)}`

  const t = EMAIL_THEME
  const trackingBlock = input.trackingNumber
    ? emailInfoBox(`
      <p style="margin:0 0 4px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.16em; color:${t.accent}; text-transform:uppercase;">Kargo Takip No</p>
      <p style="margin:0; font-family:${t.fontMono}; font-size:14px; color:${t.text}; letter-spacing:0.04em; word-break:break-all;">${escapeEmailHtml(input.trackingNumber)}</p>
    `)
    : ''

  const body = `
    ${orderNumberBox(input.order.order_number)}
    ${trackingBlock}`

  const html = transactionalLayout({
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
    log: {
      templateKey: `status_${input.newStatus}`,
      orderNumber: input.order.order_number,
    },
  })
}

// ─── E-fatura e-postası ──────────────────────────────────────────

const DRSENOL_BRAND = getBrandConfig('drsenol')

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
  const t = EMAIL_THEME
  const contact = SITE_EMAILS.hello
  const body = `
    ${orderNumberBox(order.order_number)}
    <p style="margin:0; font-family:${t.fontUi}; font-size:14px; line-height:1.7; color:${t.textMuted};">
      E-faturanız bu e-postanın ekinde yer almaktadır.
    </p>`

  const html = emailShell({
    preheader: `${order.order_number} siparişiniz için e-fatura`,
    title: 'E-faturanız hazır.',
    footerNoteHtml: `Sorularınız için <a href="mailto:${escapeEmailHtml(contact)}" style="color:${t.accentDeep}; text-decoration:none;">${escapeEmailHtml(contact)}</a> · <a href="https://${escapeEmailHtml(DRSENOL_BRAND.domain)}" style="color:${t.accentDeep}; text-decoration:none;">${escapeEmailHtml(DRSENOL_BRAND.domain)}</a>`,
    bodyHtml: `
            ${emailTitle('E-faturanız hazır.')}
            ${emailIntroHtml(`Merhaba ${escapeEmailHtml(firstName)}, ${escapeEmailHtml(DRSENOL_BRAND.displayName)} siparişiniz için e-faturanızı ekte iletiyoruz.`)}
            ${body}
    `,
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
  templateKey?: string
}): Promise<EmailResult> {
  return sendEmail({
    to: input.to,
    subject: `[Test] ${input.subject}`,
    html: input.html,
    text: input.text,
    log: { templateKey: input.templateKey ?? 'admin_test' },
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
    log: { templateKey: 'invoice', orderNumber: order.order_number },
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
