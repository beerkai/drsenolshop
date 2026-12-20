// ═══════════════════════════════════════════════════════════════
// GET /api/admin/coupons — liste + sipariş metrikleri
// POST /api/admin/coupons — yeni kupon oluştur
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { applyBrandFilter, getBrand, isBrandDbFilterEnabled } from '@/lib/brand'
import { normalizeCouponCode } from '@/lib/coupon-code'
import { fetchCouponOrderMetrics } from '@/lib/coupon-admin-metrics'
import { istanbulLocalInputToIso } from '@/lib/coupon-datetime'
import { getSupabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

interface CreateBody {
  code?: string
  description?: string | null
  discount_type?: 'percent' | 'fixed'
  discount_value?: number
  min_subtotal?: number
  max_uses?: number
  valid_from?: string | null
  valid_until?: string | null
  is_active?: boolean
}

function parseCouponTimestamp(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined || raw === '') return null
  const fromIstanbul = istanbulLocalInputToIso(raw)
  if (fromIstanbul) return fromIstanbul
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

export async function GET() {
  const admin = await getCurrentAdmin()
  if (!admin) return NextResponse.json({ ok: false, message: 'Yetkisiz' }, { status: 401 })

  const supabase = getSupabaseAdmin()
  let query = supabase.from('coupons').select('*').order('created_at', { ascending: false }).limit(100)
  query = applyBrandFilter(query, { scope: 'storefront' })

  const [{ data, error }, metrics] = await Promise.all([query, fetchCouponOrderMetrics()])

  if (error) {
    console.error('[coupons GET] hata:', error.message)
    return NextResponse.json({ ok: false, message: 'Liste alınamadı.' }, { status: 500 })
  }

  const coupons = (data ?? []).map((row) => {
    const code = normalizeCouponCode(String(row.code ?? ''))
    const m = metrics.get(code) ?? { usage_count: 0, attributed_revenue: 0 }
    return {
      ...row,
      order_usage_count: m.usage_count,
      attributed_revenue: m.attributed_revenue,
    }
  })

  return NextResponse.json({ ok: true, coupons })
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

  const code = normalizeCouponCode(body.code ?? '')
  if (!code) return NextResponse.json({ ok: false, message: 'Kod gerekli.' }, { status: 400 })
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    return NextResponse.json({ ok: false, message: 'Kod 3-40 karakter, harf/rakam/_/- içerebilir.' }, { status: 400 })
  }
  if (body.discount_type !== 'percent' && body.discount_type !== 'fixed') {
    return NextResponse.json({ ok: false, message: 'discount_type "percent" veya "fixed" olmalı.' }, { status: 400 })
  }
  const value = Number(body.discount_value ?? 0)
  if (!Number.isFinite(value) || value < 0) {
    return NextResponse.json({ ok: false, message: 'Geçersiz indirim değeri.' }, { status: 400 })
  }
  if (body.discount_type === 'percent' && value > 100) {
    return NextResponse.json({ ok: false, message: "Yüzde indirim 100'ü geçemez." }, { status: 400 })
  }

  const validFrom = parseCouponTimestamp(body.valid_from ?? null)
  const validUntil = parseCouponTimestamp(body.valid_until ?? null)
  if (validFrom && validUntil && Date.parse(validFrom) > Date.parse(validUntil)) {
    return NextResponse.json({ ok: false, message: 'Bitiş tarihi başlangıçtan önce olamaz.' }, { status: 400 })
  }

  const insertRow: Record<string, unknown> = {
    code,
    description: body.description?.trim() || null,
    discount_type: body.discount_type,
    discount_value: value,
    min_subtotal: Math.max(0, Number(body.min_subtotal ?? 0)),
    max_uses: Math.max(0, Math.floor(Number(body.max_uses ?? 0))),
    valid_from: validFrom,
    valid_until: validUntil,
    is_active: body.is_active !== false,
  }
  if (isBrandDbFilterEnabled()) {
    insertRow.brand = getBrand()
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from('coupons').insert(insertRow).select().single()

  if (error) {
    if (/duplicate key|unique/i.test(error.message)) {
      return NextResponse.json({ ok: false, message: 'Bu kod zaten kullanımda.' }, { status: 409 })
    }
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, coupon: data })
}