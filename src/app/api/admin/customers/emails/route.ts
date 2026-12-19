// GET /api/admin/customers/emails?email=...

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { listCustomerEmailsForAdmin } from '@/lib/customer-email-log'

export async function GET(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  }

  const url = new URL(request.url)
  const email = url.searchParams.get('email')?.trim()
  if (!email) {
    return NextResponse.json({ ok: false, message: 'email parametresi gerekli.' }, { status: 400 })
  }

  try {
    const { emails, migrationPending } = await listCustomerEmailsForAdmin(email)
    return NextResponse.json({
      ok: true,
      emails,
      ...(migrationPending ? { migrationPending: true } : {}),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Sorgu hatası'
    console.error('[admin/customers/emails] hata:', message)
    return NextResponse.json({ ok: false, message }, { status: 500 })
  }
}