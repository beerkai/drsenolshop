// ═══════════════════════════════════════════════════════════════
// Site geneli iletişim & sosyal sabitleri — tek kaynak
// ═══════════════════════════════════════════════════════════════

export const INSTAGRAM_HANDLE = '@drsenol.shop'
export const INSTAGRAM_URL = 'https://instagram.com/drsenol.shop'

export const TRENDYOL_STORE_URL =
  'https://www.trendyol.com/magaza/dr-senol-shop-m-378521'
export const HEPSIBURADA_STORE_URL =
  'https://www.hepsiburada.com/magaza/dr-senol-shop'

export const SITE_EMAILS = {
  hello: 'hello@drsenol.shop',
  destek: 'destek@drsenol.shop',
  siparis: 'siparis@drsenol.shop',
} as const

/** Vitrin açık adresi — iletişim sayfası */
export const SITE_ADDRESS_LINE = 'Derekızık Mah. Köy İçi Eski Saitabat Yolu'
export const SITE_ADDRESS_LOCALITY = 'Kestel/Bursa 16450'
export const SITE_OPEN_ADDRESS = `${SITE_ADDRESS_LINE}, ${SITE_ADDRESS_LOCALITY}`

/** Google yol tarifi — iletişim sayfasındaki buton */
export const SITE_DIRECTIONS_URL = 'https://share.google/vQg38qZltYptjp2Uy'

/** Tıklanınca WhatsApp sohbeti açılır */
export const SITE_WHATSAPP_DISPLAY = '+90 536 379 42 99'
export const SITE_WHATSAPP_URL = 'https://wa.me/905363794299'

export function mailto(email: string): string {
  return `mailto:${email}`
}

/** Footer ve formların kullandığı üç adres — sıra: genel, destek, sipariş. */
export const SITE_CONTACT_EMAIL_ORDER = [
  SITE_EMAILS.hello,
  SITE_EMAILS.destek,
  SITE_EMAILS.siparis,
] as const

/**
 * CMS satırlarının etiketini korur, adresi bu modüldeki değere bağlar.
 * Üçten farklı uzunlukta gelirse mevcut Türkçe etiketlere düşer.
 */
export function bindContactEmailAddresses<T extends { label: string; address: string }>(
  rows: readonly T[],
): T[] {
  if (rows.length === SITE_CONTACT_EMAIL_ORDER.length) {
    return rows.map((row, i) => ({ ...row, address: SITE_CONTACT_EMAIL_ORDER[i] }))
  }
  return [
    { label: 'Genel', address: SITE_EMAILS.hello },
    { label: 'Destek', address: SITE_EMAILS.destek },
    { label: 'Sipariş', address: SITE_EMAILS.siparis },
  ] as T[]
}
