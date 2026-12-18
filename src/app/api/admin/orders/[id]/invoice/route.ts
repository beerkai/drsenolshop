// ═══════════════════════════════════════════════════════════════
// POST /api/admin/orders/[id]/invoice — e-fatura yükle + müşteriye gönder
// GET  /api/admin/orders/[id]/invoice — yönetici indirme (imzalı yönlendirme)
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import {
  emailNotConfiguredMessage,
  emailSendFailedMessage,
  isEmailConfigured,
  sendOrderInvoiceEmail,
} from '@/lib/email'
import {
  buildInvoiceStoragePath,
  ORDER_INVOICE_BUCKET,
  parseInvoiceUpload,
} from '@/lib/order-invoices'
import { getSupabaseAdmin } from '@/lib/supabase'
import type { Order } from '@/types'

type InvoiceOrderRow = Pick<
  Order,
  | 'id'
  | 'order_number'
  | 'brand'
  | 'customer_email'
  | 'customer_name'
  | 'invoice_storage_path'
  | 'invoice_filename'
>

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  }

  const { id } = await params
  const supabase = getSupabaseAdmin()

  const { data: order, error } = await supabase
    .from('orders')
    .select('invoice_storage_path, invoice_filename')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('[orders/invoice] okuma hatası:', error.message)
    return NextResponse.json({ ok: false, message: 'Sipariş okunamadı.' }, { status: 500 })
  }
  if (!order?.invoice_storage_path) {
    return NextResponse.json({ ok: false, message: 'Bu siparişe yüklenmiş fatura yok.' }, { status: 404 })
  }

  const { data: signed, error: signErr } = await supabase.storage
    .from(ORDER_INVOICE_BUCKET)
    .createSignedUrl(order.invoice_storage_path, 120)

  if (signErr || !signed?.signedUrl) {
    console.error('[orders/invoice] imzalı url hatası:', signErr?.message)
    return NextResponse.json({ ok: false, message: 'Fatura indirme adresi alınamadı.' }, { status: 500 })
  }

  const downloadName = order.invoice_filename ?? 'efatura.pdf'
  const url = new URL(signed.signedUrl)
  url.searchParams.set('download', downloadName)

  return NextResponse.redirect(url.toString(), { status: 302 })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  }

  const { id } = await params
  const supabase = getSupabaseAdmin()

  const { data: order, error: readErr } = await supabase
    .from('orders')
    .select(
      'id, order_number, brand, customer_email, customer_name, invoice_storage_path, invoice_filename'
    )
    .eq('id', id)
    .maybeSingle()

  if (readErr || !order) {
    return NextResponse.json({ ok: false, message: 'Sipariş bulunamadı.' }, { status: 404 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ ok: false, message: 'Dosya okunamadı.' }, { status: 400 })
  }

  const raw = form.get('file')
  if (!(raw instanceof File)) {
    return NextResponse.json({ ok: false, message: 'Dosya seçilmedi.' }, { status: 400 })
  }

  const parsed = parseInvoiceUpload(raw)
  if ('error' in parsed) {
    return NextResponse.json({ ok: false, message: parsed.error }, { status: 400 })
  }

  const path = buildInvoiceStoragePath(order.id, parsed.ext)
  const buffer = Buffer.from(await raw.arrayBuffer())

  const { error: upErr } = await supabase.storage
    .from(ORDER_INVOICE_BUCKET)
    .upload(path, buffer, { contentType: parsed.contentType, upsert: true })

  if (upErr) {
    console.error('[orders/invoice] yükleme hatası:', upErr.message)
    return NextResponse.json(
      { ok: false, message: `Fatura yüklenemedi: ${upErr.message}` },
      { status: 500 }
    )
  }

  const previousPath = (order as InvoiceOrderRow).invoice_storage_path
  const { error: dbErr } = await supabase
    .from('orders')
    .update({
      invoice_storage_path: path,
      invoice_filename: parsed.safeFilename,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (dbErr) {
    console.error('[orders/invoice] sipariş güncelleme hatası:', dbErr.message)
    await supabase.storage.from(ORDER_INVOICE_BUCKET).remove([path])
    return NextResponse.json({ ok: false, message: 'Sipariş kaydı güncellenemedi.' }, { status: 500 })
  }

  if (previousPath && previousPath !== path) {
    const { error: rmErr } = await supabase.storage.from(ORDER_INVOICE_BUCKET).remove([previousPath])
    if (rmErr) {
      console.warn('[orders/invoice] eski fatura silinemedi:', rmErr.message)
    }
  }

  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message: emailNotConfiguredMessage(),
        uploaded: true,
        invoice_storage_path: path,
        invoice_filename: parsed.safeFilename,
      },
      { status: 502 }
    )
  }

  const attachmentBase64 = buffer.toString('base64')
  const mail = await sendOrderInvoiceEmail({
    order: order as Order,
    attachmentFilename: parsed.safeFilename,
    attachmentBase64,
  })

  if (!mail.ok) {
    const detail =
      mail.error === 'not_configured'
        ? undefined
        : typeof mail.error === 'string'
          ? mail.error
          : 'send_failed'
    const message =
      mail.error === 'not_configured'
        ? emailNotConfiguredMessage()
        : emailSendFailedMessage(detail)
    return NextResponse.json(
      {
        ok: false,
        message,
        uploaded: true,
        invoice_storage_path: path,
        invoice_filename: parsed.safeFilename,
      },
      { status: 502 }
    )
  }

  const sentAt = new Date().toISOString()
  const { error: sentErr } = await supabase
    .from('orders')
    .update({
      invoice_sent_at: sentAt,
      invoice_sent_to: order.customer_email,
      updated_at: sentAt,
    })
    .eq('id', id)

  if (sentErr) {
    console.error('[orders/invoice] gönderim damgası hatası:', sentErr.message)
    return NextResponse.json(
      {
        ok: false,
        message:
          'Fatura yüklendi ve e-posta gönderildi ancak sipariş kaydına işlenemedi. Sayfayı yenileyin.',
        uploaded: true,
        emailSent: true,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    ok: true,
    message: `E-fatura ${order.customer_email} adresine gönderildi.`,
    invoice_filename: parsed.safeFilename,
    invoice_sent_at: sentAt,
    invoice_sent_to: order.customer_email,
  })
}