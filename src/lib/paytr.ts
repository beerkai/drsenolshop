// ═══════════════════════════════════════════════════════════════
// PayTR iframe ödeme yardımcıları
// ─ Token üretimi (HMAC-SHA256 base64 hash)
// ─ Callback hash doğrulama
// ─ Çoklu mağaza: drsenol PAYTR_* / goldylium PAYTR_GOLDYLIUM_*
// ─ Test modu yalnız önizlemede: PAYTR_TEST_MODE=1
//
// Referans: https://dev.paytr.com/iframe-api
// ═══════════════════════════════════════════════════════════════

import crypto from 'node:crypto'
import type { Order, OrderItem } from '@/types'
import { type BrandId, getBrandConfig, orderShopBrand } from '@/lib/brand'

const PAYTR_TOKEN_URL = 'https://www.paytr.com/odeme/api/get-token'

export interface PaytrCredentials {
  brand: BrandId
  merchant_id: string
  merchant_key: string
  merchant_salt: string
  test_mode: '0' | '1'
}

/** Canlı deploy'da her zaman kapalı. Önizlemede PAYTR_TEST_MODE=1 ile açılır. */
export function isLiveDeploy(): boolean {
  if (process.env.VERCEL_ENV === 'production') return true
  if (process.env.CLOUDFLARE_ENV?.trim() === 'production') return true
  return false
}

export function isPaytrTestMode(): boolean {
  if (isLiveDeploy()) return false
  return process.env.PAYTR_TEST_MODE?.trim() === '1'
}

function readEnv(name: string): string | null {
  const v = process.env[name]?.trim()
  return v || null
}

/** Marka bazlı PayTR env anahtarları */
export function paytrEnvVarNames(brand: BrandId): { id: string; key: string; salt: string } {
  if (brand === 'goldylium') {
    return {
      id: 'PAYTR_GOLDYLIUM_MERCHANT_ID',
      key: 'PAYTR_GOLDYLIUM_MERCHANT_KEY',
      salt: 'PAYTR_GOLDYLIUM_MERCHANT_SALT',
    }
  }
  return {
    id: 'PAYTR_MERCHANT_ID',
    key: 'PAYTR_MERCHANT_KEY',
    salt: 'PAYTR_MERCHANT_SALT',
  }
}

export function getPaytrCredentialsForBrand(brand: BrandId): PaytrCredentials | null {
  const names = paytrEnvVarNames(brand)
  const merchant_id = readEnv(names.id)
  const merchant_key = readEnv(names.key)
  const merchant_salt = readEnv(names.salt)
  if (!merchant_id || !merchant_key || !merchant_salt) return null
  const test_mode = isPaytrTestMode() ? '1' : '0'
  return { brand, merchant_id, merchant_key, merchant_salt, test_mode }
}

/** Geriye uyumluluk: drsenol merchant */
export function getPaytrCredentials(): PaytrCredentials | null {
  return getPaytrCredentialsForBrand('drsenol')
}

export function isPaytrConfiguredForBrand(brand: BrandId): boolean {
  return getPaytrCredentialsForBrand(brand) !== null
}

export function isPaytrConfigured(brand?: BrandId): boolean {
  const b = brand ?? 'drsenol'
  return isPaytrConfiguredForBrand(b)
}

export function paytrConfigurationError(brand: BrandId): string | null {
  if (isPaytrConfiguredForBrand(brand)) return null
  if (brand === 'goldylium') {
    return 'Goldylium kart ödemesi henüz yapılandırılmadı. Lütfen havale/EFT seçin veya daha sonra tekrar deneyin.'
  }
  return 'PayTR yapılandırılmamış'
}

// PayTR user_basket: base64(JSON([[name, price_str, quantity], ...]))
export function buildPaytrBasket(items: OrderItem[]): string {
  const arr = items.map((it) => {
    const name = it.product_name + (it.variant_label ? ` / ${it.variant_label}` : '')
    const price = (Math.round(it.unit_price * 100) / 100).toFixed(2)
    return [name.slice(0, 80), price, it.quantity]
  })
  return Buffer.from(JSON.stringify(arr), 'utf8').toString('base64')
}

interface InitInput {
  order: Order
  items: OrderItem[]
  user_ip: string
  merchant_ok_url: string
  merchant_fail_url: string
}

export interface PaytrInitResult {
  ok: true
  token: string
  iframe_url: string
}

export interface PaytrInitError {
  ok: false
  status: number
  message: string
  raw?: unknown
}

export function computePaytrInitToken(cred: PaytrCredentials, hashInput: {
  user_ip: string
  merchant_oid: string
  email: string
  payment_amount: string
  user_basket: string
  no_installment: string
  max_installment: string
  currency: string
}): string {
  const hashStr =
    cred.merchant_id +
    hashInput.user_ip +
    hashInput.merchant_oid +
    hashInput.email +
    hashInput.payment_amount +
    hashInput.user_basket +
    hashInput.no_installment +
    hashInput.max_installment +
    hashInput.currency +
    cred.test_mode

  return crypto
    .createHmac('sha256', cred.merchant_key)
    .update(hashStr + cred.merchant_salt)
    .digest('base64')
}

export function computePaytrCallbackHash(
  cred: Pick<PaytrCredentials, 'merchant_key' | 'merchant_salt'>,
  fields: { merchant_oid: string; status: string; total_amount: string },
): string {
  return crypto
    .createHmac('sha256', cred.merchant_key)
    .update(fields.merchant_oid + cred.merchant_salt + fields.status + fields.total_amount)
    .digest('base64')
}

export function verifyPaytrCallbackWithCredentials(
  form: Record<string, string>,
  cred: Pick<PaytrCredentials, 'merchant_key' | 'merchant_salt'>,
): boolean {
  const merchant_oid = form.merchant_oid
  const status = form.status
  const total_amount = form.total_amount
  const hash = form.hash
  if (!merchant_oid || !status || !total_amount || !hash) return false

  const expected = computePaytrCallbackHash(cred, { merchant_oid, status, total_amount })
  return expected === hash
}

/** Üretimde test_mode=1 bildirimlerini reddet (hash test_mode içermez). */
export function rejectPaytrTestModeCallback(form: Record<string, string>): boolean {
  if (!isLiveDeploy()) return false
  if (isPaytrTestMode()) return false
  return form.test_mode === '1'
}

/**
 * PayTR get-token endpoint'inden iframe token'ı alır.
 * Fiyat kuruş cinsinden gönderilir (1250.50 TL → 125050).
 */
export async function paytrInitToken(input: InitInput): Promise<PaytrInitResult | PaytrInitError> {
  const brand = orderShopBrand(input.order)
  const cred = getPaytrCredentialsForBrand(brand)
  if (!cred) {
    const msg = paytrConfigurationError(brand) ?? 'PayTR yapılandırılmamış'
    return { ok: false, status: brand === 'goldylium' ? 503 : 503, message: msg }
  }

  const merchant_oid = input.order.order_number.replace(/[^a-zA-Z0-9]/g, '')
  const email = input.order.customer_email
  const payment_amount = String(Math.round(input.order.total_amount * 100))
  const user_name = input.order.customer_name
  const user_phone = input.order.customer_phone || '0000000000'
  const shippingAddr = (input.order.shipping_address ?? {}) as Record<string, string>
  const user_address = [
    shippingAddr.address_line1,
    shippingAddr.address_line2,
    shippingAddr.district,
    shippingAddr.city,
  ].filter(Boolean).join(', ').slice(0, 400) || '-'

  const user_basket = buildPaytrBasket(input.items)
  const no_installment = '0'
  const max_installment = '0'
  const currency = 'TL'
  const timeout_limit = '30'
  const lang = 'tr'

  const paytr_token = computePaytrInitToken(cred, {
    user_ip: input.user_ip,
    merchant_oid,
    email,
    payment_amount,
    user_basket,
    no_installment,
    max_installment,
    currency,
  })

  const params = new URLSearchParams({
    merchant_id: cred.merchant_id,
    user_ip: input.user_ip,
    merchant_oid,
    email,
    payment_amount,
    paytr_token,
    user_basket,
    debug_on: cred.test_mode,
    no_installment,
    max_installment,
    user_name,
    user_address,
    user_phone,
    merchant_ok_url: input.merchant_ok_url,
    merchant_fail_url: input.merchant_fail_url,
    timeout_limit,
    currency,
    test_mode: cred.test_mode,
    lang,
  })

  let res: Response
  try {
    res = await fetch(PAYTR_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    })
  } catch (err) {
    return { ok: false, status: 502, message: `PayTR'ye ulaşılamadı: ${(err as Error).message}` }
  }

  let json: { status?: string; token?: string; reason?: string }
  try {
    json = await res.json()
  } catch {
    return { ok: false, status: 502, message: 'PayTR cevabı parse edilemedi' }
  }

  if (json.status !== 'success' || !json.token) {
    return { ok: false, status: 400, message: json.reason || 'PayTR token alınamadı', raw: json }
  }

  return {
    ok: true,
    token: json.token,
    iframe_url: `https://www.paytr.com/odeme/guvenli/${json.token}`,
  }
}

/**
 * PayTR async callback hash doğrulama (sipariş markasına göre merchant).
 * @deprecated Doğrudan verifyPaytrCallbackWithCredentials kullanın; sipariş lookup sonrası.
 */
export function verifyPaytrCallback(form: Record<string, string>): boolean {
  const cred = getPaytrCredentials()
  if (!cred) return false
  return verifyPaytrCallbackWithCredentials(form, cred)
}

export function merchantCallbackBaseUrl(brand: BrandId): string {
  return getBrandConfig(brand).siteUrl.replace(/\/$/, '')
}

/** Client IP'i alır — header öncelikli */
export function getClientIp(req: Request): string {
  const xf = req.headers.get('x-forwarded-for')
  if (xf) return xf.split(',')[0].trim()
  const real = req.headers.get('x-real-ip')
  if (real) return real.trim()
  return '0.0.0.0'
}