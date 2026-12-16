// Oturum var mı — ürün sayfası bunu istemciden sorar, sayfa ISR kalır.

import { NextResponse } from 'next/server'
import { getCurrentCustomer } from '@/lib/customer-auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const me = await getCurrentCustomer()
  // Misafir oturum yokluğu 401 değil: ürün sayfası bunu her açılışta sorar,
  // tarayıcı 401'i konsol hatası olarak basar. Gövde hâlâ { ok: false }.
  if (!me) {
    return NextResponse.json({ ok: false })
  }
  return NextResponse.json({ ok: true })
}
