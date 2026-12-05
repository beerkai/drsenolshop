// Oturum var mı — ürün sayfası bunu istemciden sorar, sayfa ISR kalır.

import { NextResponse } from 'next/server'
import { getCurrentCustomer } from '@/lib/customer-auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const me = await getCurrentCustomer()
  if (!me) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  return NextResponse.json({ ok: true })
}
