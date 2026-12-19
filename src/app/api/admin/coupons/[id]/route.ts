// ═══════════════════════════════════════════════════════════════
// PATCH /api/admin/coupons/[id] — alan güncelleme
// DELETE /api/admin/coupons/[id] — kupon sil
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { istanbulLocalInputToIso } from '@/lib/coupon-datetime'
import { getSupabaseAdmin } from '@/lib/supabase'

function parseCouponTimestamp(raw: string | null | undefined): string | null | undefined {
  if (raw === undefined) return undefined
  if (raw === null || raw === '') return null
  const fromIstanbul = istanbulLocalInputToIso(raw)
  if (fromIstanbul) return fromIstanbul
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { id } = await params
  let body: {
    is_active?: boolean
    valid_from?: string | null
    valid_until?: string | null
    max_uses?: number
    min_subtotal?: number
    description?: string | null
    discount_type?: 'percent' | 'fixed'
    discount_value?: number
  }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const updates: Record<string, unknown> = {}
  if (typeof body.is_active === 'boolean') updates.is_active = body.is_active
  const validFrom = parseCouponTimestamp(body.valid_from)
  if (validFrom !== undefined) updates.valid_from = validFrom
  const validUntil = parseCouponTimestamp(body.valid_until)
  if (validUntil !== undefined) updates.valid_until = validUntil
  if (typeof body.max_uses === 'number') updates.max_uses = Math.max(0, Math.floor(body.max_uses))
  if (typeof body.min_subtotal === 'number') updates.min_subtotal = Math.max(0, body.min_subtotal)
  if (body.description !== undefined) updates.description = body.description?.trim() || null
  if (body.discount_type === 'percent' || body.discount_type === 'fixed') {
    updates.discount_type = body.discount_type
  }
  if (typeof body.discount_value === 'number' && Number.isFinite(body.discount_value)) {
    const dv = body.discount_value
    const type = (body.discount_type ?? updates.discount_type) as string | undefined
    if (type === 'percent' && dv > 100) {
      return NextResponse.json({ ok: false, message: "Yüzde indirim 100'ü geçemez." }, { status: 400 })
    }
    if (dv >= 0) updates.discount_value = dv
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ ok: false, message: 'Güncellenecek alan yok.' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('coupons').update(updates).eq('id', id)
  if (error) return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })
  const { id } = await params
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}