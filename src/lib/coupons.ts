// ═══════════════════════════════════════════════════════════════
// İndirim kuponu doğrulama & kullanım
// ─ Yalnız sunucu tarafı; RPC üzerinden atomik
// ═══════════════════════════════════════════════════════════════

import { getSupabaseAdmin, isSupabaseConfigured } from './supabase'
import { getBrand, isBrandDbFilterEnabled } from '@/lib/brand'
import { normalizeCouponCode } from '@/lib/coupon-code'

export interface Coupon {
  id: string
  code: string
  description: string | null
  discount_type: 'percent' | 'fixed'
  discount_value: number
  min_subtotal: number
  max_uses: number
  used_count: number
  valid_from: string | null
  valid_until: string | null
  is_active: boolean
  created_at: string
}

export type ValidateCouponResult =
  | { ok: true; code: string; discount: number; discount_type: 'percent' | 'fixed'; discount_value: number }
  | { ok: false; code: 'NOT_FOUND' | 'INACTIVE' | 'NOT_YET' | 'EXPIRED' | 'EXHAUSTED' | 'MIN_SUBTOTAL' | 'NO_CONFIG' | 'DB_ERROR'; message: string }

export async function validateCoupon(code: string, subtotal: number): Promise<ValidateCouponResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, code: 'NO_CONFIG', message: 'Sistem hazır değil.' }
  }
  const normalizedCode = normalizeCouponCode(code)
  if (!normalizedCode) {
    return { ok: false, code: 'NOT_FOUND', message: 'Kupon kodu girin.' }
  }

  const supabase = getSupabaseAdmin()
  const rpcArgs: { p_code: string; p_subtotal: number; p_brand?: string } = {
    p_code: normalizedCode,
    p_subtotal: subtotal,
  }
  if (isBrandDbFilterEnabled()) {
    rpcArgs.p_brand = getBrand()
  }

  const { data, error } = await supabase.rpc('consume_coupon', rpcArgs)

  if (error) {
    console.error('[coupons] consume_coupon hatası:', error.message)
    return { ok: false, code: 'DB_ERROR', message: 'Kupon doğrulanamadı.' }
  }

  const r = data as Record<string, unknown>
  if (r.ok) {
    return {
      ok: true,
      code: String(r.code),
      discount: Number(r.discount),
      discount_type: r.discount_type as 'percent' | 'fixed',
      discount_value: Number(r.discount_value),
    }
  }
  return {
    ok: false,
    code: (r.code as ValidateCouponResult extends { ok: false; code: infer C } ? C : never) || 'DB_ERROR',
    message: String(r.message ?? 'Kupon doğrulanamadı.'),
  }
}

export async function incrementCouponUsage(code: string, brand?: string): Promise<void> {
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseAdmin()
  const args: { p_code: string; p_brand?: string } = { p_code: normalizeCouponCode(code) }
  if (isBrandDbFilterEnabled()) {
    args.p_brand = brand ?? getBrand()
  }
  await supabase.rpc('increment_coupon_usage', args)
}
