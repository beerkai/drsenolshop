// ═══════════════════════════════════════════════════════════════
// Site-geneli ayarlar (key/value JSONB)
// ─ Sunucu okuma için isSupabaseConfigured + getSupabase / Admin
// ═══════════════════════════════════════════════════════════════

import { unstable_cache } from 'next/cache'
import { getSupabase, getSupabaseAdmin, isSupabaseConfigured } from './supabase'
import { applyBrandFilter, getBrand, isBrandDbFilterEnabled } from '@/lib/brand'
import { DEFAULT_COURIER_NAME } from '@/lib/courier'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from './shipping-policy'

export interface BankInfo {
  bank_name: string
  account_holder: string
  iban: string
  enabled: boolean
}

const EMPTY_BANK: BankInfo = { bank_name: '', account_holder: '', iban: '', enabled: false }

// ─── Kargo Yapılandırması ────────────────────────────────────────
export interface ShippingConfig {
  flat_fee: number          // Sabit kargo ücreti (TL, KDV dahil)
  free_threshold: number    // Bu tutar ve üzeri sipariş → ücretsiz (TL, 0 = devre dışı)
  courier_name: string      // Admin iç kayıt; müşteri yüzünde gösterilmez
}

const DEFAULT_SHIPPING: ShippingConfig = {
  flat_fee: SHIPPING_FLAT_FEE,
  free_threshold: SHIPPING_FREE_THRESHOLD,
  courier_name: DEFAULT_COURIER_NAME,
}

/** Public read (anon SELECT açık) */
export async function getSiteSetting<T = Record<string, unknown>>(key: string): Promise<T | null> {
  if (!isSupabaseConfigured()) return null
  let query = getSupabase().from('site_settings').select('value').eq('key', key)
  query = applyBrandFilter(query, { scope: 'storefront' })
  const { data } = await query.maybeSingle()
  return (data?.value as T) ?? null
}

/** Admin upsert — hem eski PK (key) hem 0031 sonrası (brand,key) ile çalışır */
export async function setSiteSetting(key: string, value: Record<string, unknown>): Promise<boolean> {
  if (!isSupabaseConfigured()) return false
  const supabase = getSupabaseAdmin()

  const scopedBrand = isBrandDbFilterEnabled() ? getBrand() : 'drsenol'

  let error = (
    await supabase.from('site_settings').upsert(
      { key, value, brand: scopedBrand },
      { onConflict: 'brand,key' },
    )
  ).error

  if (
    error &&
    (/column.*brand|brand.*column|could not find.*brand/i.test(error.message) ||
      /brand,key|on_conflict/i.test(error.message))
  ) {
    const legacy = await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' })
    error = legacy.error
  }

  return !error
}

async function loadBankInfo(): Promise<BankInfo> {
  const v = await getSiteSetting<Partial<BankInfo>>('bank_info')
  return {
    bank_name: v?.bank_name ?? EMPTY_BANK.bank_name,
    account_holder: v?.account_holder ?? EMPTY_BANK.account_holder,
    iban: v?.iban ?? EMPTY_BANK.iban,
    enabled: v?.enabled ?? EMPTY_BANK.enabled,
  }
}

/** Sipariş oluşturma ve admin taze okur. */
export async function getBankInfo(): Promise<BankInfo> {
  return loadBankInfo()
}

/** Checkout bootstrap gibi sıcak okumalar. 5 dk; ücret hesabı bunu kullanmaz. */
export const getBankInfoCached = unstable_cache(loadBankInfo, ['bank-info-v1'], {
  revalidate: 300,
})

export async function setBankInfo(input: BankInfo): Promise<boolean> {
  return setSiteSetting('bank_info', {
    bank_name: input.bank_name.trim(),
    account_holder: input.account_holder.trim(),
    iban: input.iban.replace(/\s+/g, '').toUpperCase(),
    enabled: input.enabled,
  })
}

// ─── Kargo ───────────────────────────────────────────────────────

function toFiniteNumber(v: unknown, fallback = 0): number {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number)
  return Number.isFinite(n) ? n : fallback
}

async function loadShippingConfig(): Promise<ShippingConfig> {
  const v = await getSiteSetting<Partial<ShippingConfig>>('shipping_config')
  return {
    flat_fee: Math.max(0, toFiniteNumber(v?.flat_fee, DEFAULT_SHIPPING.flat_fee)),
    free_threshold: Math.max(0, toFiniteNumber(v?.free_threshold, DEFAULT_SHIPPING.free_threshold)),
    courier_name: (v?.courier_name ?? DEFAULT_SHIPPING.courier_name).toString().trim(),
  }
}

/** Sipariş oluşturma taze kargo ücretini kullanır. */
export async function getShippingConfig(): Promise<ShippingConfig> {
  return loadShippingConfig()
}

/** Sepet doğrulama ve statik yardım sayfaları. Sipariş yazmaz. */
export const getShippingConfigCached = unstable_cache(loadShippingConfig, ['shipping-config-v1'], {
  revalidate: 300,
})

export async function setShippingConfig(input: ShippingConfig): Promise<boolean> {
  return setSiteSetting('shipping_config', {
    flat_fee: Math.max(0, toFiniteNumber(input.flat_fee)),
    free_threshold: Math.max(0, toFiniteNumber(input.free_threshold)),
    courier_name: input.courier_name.trim(),
  })
}

/**
 * Subtotal'a göre kargo ücretini hesaplar.
 * - free_threshold > 0 ve subtotal >= eşik → 0
 * - aksi halde flat_fee
 */
export function calculateShipping(subtotal: number, config: ShippingConfig): number {
  if (config.flat_fee <= 0) return 0
  if (config.free_threshold > 0 && subtotal >= config.free_threshold) return 0
  return config.flat_fee
}
