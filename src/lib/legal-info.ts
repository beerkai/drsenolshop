// ═══════════════════════════════════════════════════════════════
// Tüzel kişi & iletişim bilgileri — yasal sayfalar için tek kaynak
// ─ Env'den okunur (NEXT_PUBLIC_* prefix ile build-time inline)
// ─ Eksik resmi kimlik alanları boş döner; sayfalar bunları basmaz
// ─ Üretimde Vercel env: NEXT_PUBLIC_LEGAL_NAME, TAX_*, MERSIS, PHONE
// ═══════════════════════════════════════════════════════════════

import { SITE_OPEN_ADDRESS, SITE_WHATSAPP_DISPLAY } from '@/lib/site-contact'
import { getBrand } from '@/lib/brand/get-brand'
import { getBrandConfig } from '@/lib/brand/config'
import { getSiteUrl } from '@/lib/site-url'

export interface LegalCompanyInfo {
  legal_name: string         // Resmi ticari unvan
  trade_name: string         // Marka adı (Dr. Şenol Shop)
  tax_office: string         // Vergi dairesi
  tax_number: string         // VKN / TCKN
  mersis: string             // MERSIS no
  address: string            // Tam adres
  city_country: string       // İl / Ülke
  email: string
  phone: string
  kep: string                // KEP adresi (varsa)
  website: string
}

function val(envKey: string, fallback = ''): string {
  return (process.env[envKey] || '').trim() || fallback
}

export function getLegalCompany(): LegalCompanyInfo {
  if (getBrand() === 'goldylium') {
    const cfg = getBrandConfig('goldylium')
    return {
      legal_name: val('NEXT_PUBLIC_GOLDYLIUM_LEGAL_NAME', cfg.legalNamePlaceholder),
      trade_name: val('NEXT_PUBLIC_GOLDYLIUM_BRAND_NAME', cfg.displayName),
      tax_office: val('NEXT_PUBLIC_GOLDYLIUM_TAX_OFFICE', val('NEXT_PUBLIC_TAX_OFFICE')),
      tax_number: val('NEXT_PUBLIC_GOLDYLIUM_TAX_NUMBER', val('NEXT_PUBLIC_TAX_NUMBER')),
      mersis: val('NEXT_PUBLIC_GOLDYLIUM_MERSIS_NO', val('NEXT_PUBLIC_MERSIS_NO')),
      address: val('NEXT_PUBLIC_GOLDYLIUM_COMPANY_ADDRESS', val('NEXT_PUBLIC_COMPANY_ADDRESS', SITE_OPEN_ADDRESS)),
      city_country: val('NEXT_PUBLIC_COMPANY_CITY', 'Bursa, Türkiye'),
      email: val('NEXT_PUBLIC_GOLDYLIUM_CONTACT_EMAIL', cfg.contactEmailPlaceholder),
      phone: val('NEXT_PUBLIC_GOLDYLIUM_CONTACT_PHONE'),
      kep: val('NEXT_PUBLIC_GOLDYLIUM_KEP_ADDRESS'),
      website: getSiteUrl(),
    }
  }

  return {
    legal_name: val('NEXT_PUBLIC_LEGAL_NAME', 'Dr. Şenol'),
    trade_name: val('NEXT_PUBLIC_BRAND_NAME', 'Dr. Şenol Shop'),
    tax_office: val('NEXT_PUBLIC_TAX_OFFICE'),
    tax_number: val('NEXT_PUBLIC_TAX_NUMBER'),
    mersis: val('NEXT_PUBLIC_MERSIS_NO'),
    address: val('NEXT_PUBLIC_COMPANY_ADDRESS', SITE_OPEN_ADDRESS),
    city_country: val('NEXT_PUBLIC_COMPANY_CITY', 'Bursa, Türkiye'),
    email: val('NEXT_PUBLIC_CONTACT_EMAIL', 'hello@drsenol.shop'),
    phone: val('NEXT_PUBLIC_CONTACT_PHONE', SITE_WHATSAPP_DISPLAY),
    kep: val('NEXT_PUBLIC_KEP_ADDRESS'),
    website: val('NEXT_PUBLIC_SITE_URL', 'https://drsenol.shop'),
  }
}

/** WhatsApp / tel: linkleri için yalnızca rakam */
export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '')
}

// Yasal sayfa son güncelleme tarihi — değiştiğinde elle güncelle.
export const LEGAL_LAST_UPDATED = '20 Eylül 2026'

/**
 * Resmi unvan veya vergi kimliği env'de yoksa true.
 * Admin / iç kontrol için; vitrin sayfalarında uyarı basılmaz.
 */
export function isLegalInfoIncomplete(): boolean {
  return !val('NEXT_PUBLIC_LEGAL_NAME') || !val('NEXT_PUBLIC_TAX_NUMBER')
}
