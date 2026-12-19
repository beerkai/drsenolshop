// POST /api/admin/email-templates/send-test — seçili şablonu Resend ile test gönderir

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { renderEmailTemplateForApi } from '@/lib/email-template-catalog'
import { isEmailConfigured, sendPreviewEmail } from '@/lib/email'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  }

  if (!isEmailConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Resend yapılandırılmamış (RESEND_API_KEY eksik).' },
      { status: 503 },
    )
  }

  let body: { id?: string; to?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const id = body.id?.trim()
  const to = body.to?.trim().toLowerCase()
  if (!id) {
    return NextResponse.json({ ok: false, message: 'id gerekli' }, { status: 400 })
  }
  if (!to || !EMAIL_RE.test(to)) {
    return NextResponse.json({ ok: false, message: 'Geçerli bir alıcı e-postası girin' }, { status: 400 })
  }

  const rendered = await renderEmailTemplateForApi(id)
  if (!rendered) {
    return NextResponse.json({ ok: false, message: 'Şablon bulunamadı' }, { status: 404 })
  }

  const result = await sendPreviewEmail({
    to,
    subject: rendered.subject,
    html: rendered.html,
    templateKey: `admin_test:${id}`,
  })

  if (!result.ok) {
    const detail = result.error ?? 'send_failed'
    return NextResponse.json({ ok: false, message: `Gönderilemedi: ${detail}` }, { status: 502 })
  }

  return NextResponse.json({
    ok: true,
    message: `Test maili ${to} adresine gönderildi.`,
    resendId: result.id,
    templateId: id,
  })
}