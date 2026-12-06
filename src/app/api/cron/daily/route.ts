// ═══════════════════════════════════════════════════════════════
// Günlük tek iş — Workers ücretsiz planda hesap başına 5 cron
// kotası başka projelerle paylaşılır. Düşük stok + ödeme hatırlatması
// aynı tetikte çalışır (07:00 UTC / 10:00 İstanbul).
// Eski /api/cron/low-stock ve /api/cron/order-reminders elle durur.
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { GET as lowStock } from '../low-stock/route'
import { GET as orderReminders } from '../order-reminders/route'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (secret) {
    const auth = request.headers.get('authorization') ?? ''
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
    }
  }

  const [stockRes, reminderRes] = await Promise.all([lowStock(request), orderReminders(request)])
  const stock = await stockRes.json().catch(() => ({ ok: false }))
  const reminders = await reminderRes.json().catch(() => ({ ok: false }))

  const ok = stockRes.ok && reminderRes.ok
  return NextResponse.json({ ok, lowStock: stock, orderReminders: reminders }, { status: ok ? 200 : 500 })
}
