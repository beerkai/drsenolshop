import { NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { catalogDiscountStatus, countProductsForDiscount } from '@/lib/catalog-discounts-admin'
import type { CatalogDiscountRow } from '@/lib/catalog-discounts-types'
import { istanbulLocalInputToIso } from '@/lib/coupon-datetime'
import { isCatalogDiscountSchemaError } from '@/lib/catalog-discounts-schema'
import { getSupabaseAdmin } from '@/lib/supabase'

function migrationRequiredResponse(message: string) {
  return NextResponse.json({
    ok: true,
    discounts: [],
    migrationRequired: true,
    tableMissing: true,
    message,
  })
}

export const dynamic = 'force-dynamic'

interface CreateBody {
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

function parseTs(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined || raw === '') return null
  const fromIstanbul = istanbulLocalInputToIso(raw)
  if (fromIstanbul) return fromIstanbul
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

function mapRow(row: Record<string, unknown>): CatalogDiscountRow {
  const discount_type = row.discount_type === 'fixed' ? 'fixed' : 'percent'
  const scope_type =
    row.scope_type === 'category'
      ? 'category'
      : row.scope_type === 'products'
        ? 'products'
        : 'all'
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    discount_type,
    discount_value: Number(row.discount_value ?? 0),
    scope_type,
    category_id: row.category_id ? String(row.category_id) : null,
    starts_at: row.starts_at ? String(row.starts_at) : null,
    ends_at: row.ends_at ? String(row.ends_at) : null,
    is_active: row.is_active !== false,
    priority: Math.round(Number(row.priority ?? 0)),
  }
}

export async function GET() {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('catalog_discounts')
    .select('*')
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    if (isCatalogDiscountSchemaError(error)) {
      return migrationRequiredResponse(
        'catalog_discounts tablosu henüz yok. Migration 0045 uygulayın.',
      )
    }
    console.error('[catalog-discounts GET]', error.message)
    return NextResponse.json({ ok: false, message: 'Liste alınamadı.' }, { status: 500 })
  }

  const rows = (data ?? []).map((r) => mapRow(r as Record<string, unknown>))
  const productLinks = await supabase.from('catalog_discount_products').select('discount_id, product_id')

  if (productLinks.error) {
    if (isCatalogDiscountSchemaError(productLinks.error)) {
      return migrationRequiredResponse(
        'catalog_discount_products tablosu henüz yok. Migration 0045 uygulayın.',
      )
    }
    console.error('[catalog-discounts GET] junction', productLinks.error.message)
    return NextResponse.json({ ok: false, message: 'Liste alınamadı.' }, { status: 500 })
  }

  const byDiscount: Record<string, string[]> = {}
  for (const link of productLinks.data ?? []) {
    const did = String((link as { discount_id: string }).discount_id)
    const pid = String((link as { product_id: string }).product_id)
    if (!byDiscount[did]) byDiscount[did] = []
    byDiscount[did].push(pid)
  }

  const discounts = await Promise.all(
    rows.map(async (row) => {
      const product_ids = byDiscount[row.id] ?? []
      const product_count = await countProductsForDiscount(supabase, row, product_ids)
      return {
        ...row,
        product_ids,
        product_count,
        status: catalogDiscountStatus(row),
      }
    }),
  )

  return NextResponse.json({ ok: true, discounts })
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  let body: CreateBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Geçersiz JSON' }, { status: 400 })
  }

  const name = body.name?.trim() ?? ''
  if (name.length < 2) return NextResponse.json({ ok: false, message: 'Ad en az 2 karakter.' }, { status: 400 })

  if (body.discount_type !== 'percent' && body.discount_type !== 'fixed') {
    return NextResponse.json({ ok: false, message: 'discount_type percent veya fixed olmalı.' }, { status: 400 })
  }
  const value = Number(body.discount_value ?? 0)
  if (!Number.isFinite(value) || value < 0) {
    return NextResponse.json({ ok: false, message: 'Geçersiz indirim değeri.' }, { status: 400 })
  }
  if (body.discount_type === 'percent' && value > 100) {
    return NextResponse.json({ ok: false, message: "Yüzde 100'ü geçemez." }, { status: 400 })
  }

  const scope_type =
    body.scope_type === 'category' || body.scope_type === 'products' ? body.scope_type : 'all'

  if (scope_type === 'category' && !body.category_id) {
    return NextResponse.json({ ok: false, message: 'Kategori seçin.' }, { status: 400 })
  }
  if (scope_type === 'products' && (!body.product_ids || body.product_ids.length === 0)) {
    return NextResponse.json({ ok: false, message: 'En az bir ürün seçin.' }, { status: 400 })
  }

  const starts_at = parseTs(body.starts_at ?? null)
  const ends_at = parseTs(body.ends_at ?? null)
  if (starts_at && ends_at && Date.parse(starts_at) > Date.parse(ends_at)) {
    return NextResponse.json({ ok: false, message: 'Bitiş başlangıçtan önce olamaz.' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  const { data: inserted, error } = await supabase
    .from('catalog_discounts')
    .insert({
      name,
      discount_type: body.discount_type,
      discount_value: value,
      scope_type,
      category_id: scope_type === 'category' ? body.category_id : null,
      starts_at,
      ends_at,
      is_active: body.is_active !== false,
      priority: Math.round(Number(body.priority ?? 0)),
    })
    .select('id')
    .single()

  if (error || !inserted) {
    console.error('[catalog-discounts POST]', error?.message)
    return NextResponse.json({ ok: false, message: 'Kaydedilemedi.' }, { status: 500 })
  }

  const id = String(inserted.id)
  if (scope_type === 'products' && body.product_ids) {
    const rows = body.product_ids.map((product_id) => ({ discount_id: id, product_id }))
    await supabase.from('catalog_discount_products').insert(rows)
  }

  revalidateTag('catalog-discounts', { expire: 0 })
  return NextResponse.json({ ok: true, id })
}