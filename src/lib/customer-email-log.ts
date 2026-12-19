// ═══════════════════════════════════════════════════════════════
// Müşteri e-posta günlüğü — Resend gönderimlerini kaydet (best-effort)
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin } from '@/lib/supabase'
import { missingColumnFromPostgrest, retryWithoutMissingColumns } from '@/lib/order-schema-fallback'

export type CustomerEmailLogStatus = 'sent' | 'failed'

export interface CustomerEmailLogRow {
  id: string
  recipient_email: string
  subject: string
  template_key: string | null
  order_number: string | null
  provider_message_id: string | null
  status: CustomerEmailLogStatus
  error_message: string | null
  html_body: string | null
  sent_at: string
  /** Boş veya yok = ek gönderilmedi */
  attachment_names?: string[]
}

export interface RecordCustomerEmailLogInput {
  recipientEmail: string
  subject: string
  htmlBody: string
  templateKey: string
  orderNumber?: string | null
  providerMessageId?: string | null
  status: CustomerEmailLogStatus
  errorMessage?: string | null
  attachmentNames?: string[]
}

/** Alıcı e-postasını depolama için normalize et */
export function normalizeRecipientEmail(email: string): string {
  return email.trim().toLowerCase()
}

const TEMPLATE_LABELS: Record<string, string> = {
  order_confirmed: 'Sipariş onayı',
  payment_reminder: 'Ödeme hatırlatması',
  status_paid: 'Ödeme onayı',
  status_preparing: 'Hazırlanıyor',
  status_shipped: 'Kargoya verildi',
  shipped: 'Kargoya verildi',
  status_delivered: 'Teslim edildi',
  status_cancelled: 'İptal',
  invoice: 'E-fatura',
  admin_test: 'Admin test',
}

/** Şablon anahtarını Türkçe etikete çevir */
export function templateKeyToTurkishLabel(templateKey: string | null | undefined): string {
  if (!templateKey?.trim()) return 'E-posta'
  const key = templateKey.trim()
  if (key.startsWith('admin_test')) return 'Admin test'
  if (TEMPLATE_LABELS[key]) return TEMPLATE_LABELS[key]
  if (key.startsWith('status_')) {
    const rest = key.slice('status_'.length)
    if (TEMPLATE_LABELS[`status_${rest}`]) return TEMPLATE_LABELS[`status_${rest}`]
    if (TEMPLATE_LABELS[rest]) return TEMPLATE_LABELS[rest]
  }
  return key.replace(/_/g, ' ')
}

/** Satırdan ek dosya adlarını güvenli oku */
export function attachmentNamesFromLogRow(row: Pick<CustomerEmailLogRow, 'attachment_names'>): string[] {
  const raw = row.attachment_names
  if (!Array.isArray(raw)) return []
  return raw.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
}

export function isMissingCustomerEmailLogTableError(message: string | undefined): boolean {
  if (!message) return false
  const m = message.toLowerCase()
  return (
    m.includes('customer_email_logs') &&
    (m.includes('does not exist') || m.includes('schema cache') || m.includes('could not find'))
  )
}

/** Gönderim sonrası kayıt — hata fırlatmaz */
export async function recordCustomerEmailLog(input: RecordCustomerEmailLogInput): Promise<void> {
  try {
    const recipient_email = normalizeRecipientEmail(input.recipientEmail)
    if (!recipient_email) return

    const supabase = getSupabaseAdmin()
    const attachmentNames = (input.attachmentNames ?? []).map((n) => n.trim()).filter(Boolean)
    const payload: Record<string, unknown> = {
      recipient_email,
      subject: input.subject.slice(0, 500),
      template_key: input.templateKey.slice(0, 80),
      order_number: input.orderNumber?.trim() || null,
      provider_message_id: input.providerMessageId ?? null,
      status: input.status,
      error_message: input.errorMessage?.slice(0, 2000) ?? null,
      html_body: input.htmlBody,
    }
    if (attachmentNames.length > 0) {
      payload.attachment_names = attachmentNames
    }

    const { error } = await retryWithoutMissingColumns(payload, (p) =>
      supabase.from('customer_email_logs').insert(p),
    )

    if (error) {
      console.error('[recordCustomerEmailLog] insert hatası:', error.message)
    }
  } catch (err) {
    console.error('[recordCustomerEmailLog] beklenmeyen hata:', err)
  }
}

export interface ListCustomerEmailsResult {
  emails: CustomerEmailLogRow[]
  migrationPending?: boolean
}

/** Admin: bir müşteriye giden mailler (en yeni önce, en fazla 100) */
export async function listCustomerEmailsForAdmin(email: string): Promise<ListCustomerEmailsResult> {
  const recipient = normalizeRecipientEmail(email)
  if (!recipient) return { emails: [] }

  const supabase = getSupabaseAdmin()
  const fullSelect =
    'id, recipient_email, subject, template_key, order_number, provider_message_id, status, error_message, html_body, sent_at, attachment_names'
  const baseSelect =
    'id, recipient_email, subject, template_key, order_number, provider_message_id, status, error_message, html_body, sent_at'

  const first = await supabase
    .from('customer_email_logs')
    .select(fullSelect)
    .eq('recipient_email', recipient)
    .order('sent_at', { ascending: false })
    .limit(100)

  let data: CustomerEmailLogRow[] | null = (first.data ?? null) as CustomerEmailLogRow[] | null
  let error = first.error

  if (error?.message && missingColumnFromPostgrest(error.message) === 'attachment_names') {
    const fallback = await supabase
      .from('customer_email_logs')
      .select(baseSelect)
      .eq('recipient_email', recipient)
      .order('sent_at', { ascending: false })
      .limit(100)
    data = (fallback.data ?? null) as CustomerEmailLogRow[] | null
    error = fallback.error
  }

  if (error) {
    if (isMissingCustomerEmailLogTableError(error.message)) {
      return { emails: [], migrationPending: true }
    }
    throw error
  }

  return { emails: (data ?? []) as CustomerEmailLogRow[] }
}