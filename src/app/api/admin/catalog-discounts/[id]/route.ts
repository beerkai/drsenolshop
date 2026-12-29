import { NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { istanbulLocalInputToIso } from '@/lib/coupon-datetime'
import { getSupabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

interface PatchBody {
  name?: string
  discount_type?: 'percent' | 'fixed'
  discount_value?: number
  scope_type?: 'all' | 'category' | 'products'
  category_id?: string | null
  product_ids?: string[]
  starts_at?: string | null
  ends_at?: string | null
  is_active?: boolean
  priority?: number
}

function parseTs(raw: string | null | undefined): string | null | undefined {
  if (raw === undefined) return undefined
  if (raw === null || raw === '') return null
  const fromIstanbul = istanbulLocalInputToIso(raw)
  if (fromIstanbul) return fromIstanbul
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { id } = await params
  let body: PatchBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const updates: Record<string, unknown> = {}
  if (body.name !== undefined) {
    const name = body.name.trim()
    if (name.length < 2) return NextResponse.json({ ok: false, message: 'Ad en az 2 karakter.' }, { status: 400 })
    updates.name = name
  }
  if (body.discount_type === 'percent' || body.discount_type === 'fixed') {
    updates.discount_type = body.discount_type
  }
  if (typeof body.discount_value === 'number' && Number.isFinite(body.discount_value)) {
    const type = (body.discount_type ?? updates.discount_type) as string | undefined
    if (type === 'percent' && body.discount_value > 100) {
      return NextResponse.json({ ok: false, message: "Yüzde 100'ü geçemez." }, { status: 400 })
    }
    updates.discount_value = body.discount_value
  }
  if (body.scope_type === 'all' || body.scope_type === 'category' || body.scope_type === 'products') {
    updates.scope_type = body.scope_type
    if (body.scope_type === 'all') updates.category_id = null
    if (body.scope_type === 'category') updates.category_id = body.category_id ?? null
  }
  if (body.category_id !== undefined && body.scope_type !== 'all') {
    updates.category_id = body.category_id || null
  }
  if (body.starts_at !== undefined) updates.starts_at = parseTs(body.starts_at)
  if (body.ends_at !== undefined) updates.ends_at = parseTs(body.ends_at)
  if (typeof body.is_active === 'boolean') updates.is_active = body.is_active
  if (typeof body.priority === 'number' && Number.isFinite(body.priority)) {
    updates.priority = Math.round(body.priority)
  }

  const supabase = getSupabaseAdmin()
  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('catalog_discounts').update(updates).eq('id', id)
    if (error) {
      console.error('[catalog-discounts PATCH]', error.message)
      return NextResponse.json({ ok: false, message: 'Güncellenemedi.' }, { status: 500 })
    }
  }

  if (body.product_ids !== undefined) {
    await supabase.from('catalog_discount_products').delete().eq('discount_id', id)
    if (body.product_ids.length > 0) {
      await supabase
        .from('catalog_discount_products')
        .insert(body.product_ids.map((product_id) => ({ discount_id: id, product_id })))
    }
  }

  revalidateTag('catalog-discounts', { expire: 0 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const { id } = await params
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('catalog_discounts').delete().eq('id', id)
  if (error) {
    console.error('[catalog-discounts DELETE]', error.message)
    return NextResponse.json({ ok: false, message: 'Silinemedi.' }, { status: 500 })
  }

  revalidateTag('catalog-discounts', { expire: 0 })
  return NextResponse.json({ ok: true })
}