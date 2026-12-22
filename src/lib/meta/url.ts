// ═══════════════════════════════════════════════════════════════
// Meta'ya giden sayfa adresleri — hassas yol ve sorgu temizliği
// ─ Hassas yollar (ödeme, sipariş, hesap, giriş): tarayıcı Pixel'i hiç
//   çalışmaz; sunucu olaylarında bu yollar URL olarak gönderilmez.
// ─ Sunucu olayında yalnız izinli sorgu parametreleri (utm_*, fbclid) kalır.
// ═══════════════════════════════════════════════════════════════

const LOCALE_PREFIX_RE = /^\/(tr|en)(?=\/|$)/

const SENSITIVE_PATH_PREFIXES = [
  '/odeme',
  '/siparis',
  '/siparis-takibi',
  '/hesabim',
  '/giris',
  '/kayit',
  '/sifre-unuttum',
  '/sifre-yenile',
  '/auth',
  '/admin',
  '/api',
] as const

/** Meta'ya sayfa adresiyle gidebilecek sorgu anahtarları (reklam bağlantısı parametreleri). */
export const META_URL_ALLOWED_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
  'fbclid',
] as const

const ALLOWED_PARAM_SET = new Set<string>(META_URL_ALLOWED_PARAMS)

const SENSITIVE_KEY_RE =
  /(e-?mail|phone|tel(efon)?$|gsm|mobile|token|secret|pass(word)?|sifre|parola|auth|session|^sid$|sig(nature)?|hash|otp|^code$|order|siparis|merchant|^oid$|^no$|address|adres|card|kart|cvv|iban|^name$|^ad$|soyad|first_?name|last_?name|^user|^uid$|^key$|api_?key)/i

const SENSITIVE_VALUE_RES = [
  /[^\s@]+@[^\s@]+\.[^\s@]+/, // e-posta
  /(\+?90|0)?[\s-]*5\d{2}[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}/, // TR cep telefonu
  /\b(DS|GL)-\d{4}-\d{3,}\b/i, // sipariş numarası (erişim anahtarı)
  /\b\d{13,19}\b/, // kart numarası benzeri
]

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(LOCALE_PREFIX_RE, '')
  return stripped === '' ? '/' : stripped
}

/** Pixel'in hiç çalışmayacağı, sunucu olayında URL'nin gönderilmeyeceği yollar. */
export function isMetaSensitivePath(pathname: string): boolean {
  const path = stripLocalePrefix(pathname.split('?')[0]?.split('#')[0] ?? '/').toLowerCase()
  return SENSITIVE_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
}

/** Sorguda kişisel veri / erişim anahtarı taşıyabilecek parametre var mı? */
export function hasSensitiveQuery(search: string | URLSearchParams): boolean {
  const params = typeof search === 'string' ? new URLSearchParams(search.replace(/^\?/, '')) : search
  for (const [key, value] of params) {
    if (ALLOWED_PARAM_SET.has(key)) {
      if (SENSITIVE_VALUE_RES.some((re) => re.test(value))) return true
      continue
    }
    if (SENSITIVE_KEY_RE.test(key)) return true
    if (SENSITIVE_VALUE_RES.some((re) => re.test(value))) return true
  }
  return false
}

/** Tarayıcı Pixel'i bu adreste olay gönderebilir mi? */
export function isMetaBrowserTrackingAllowed(pathname: string, search: string): boolean {
  return !isMetaSensitivePath(pathname) && !hasSensitiveQuery(search)
}

/**
 * Sunucu olayına konacak sayfa adresi: kök + yol + yalnız izinli parametreler.
 * Hassas yol veya geçersiz adres → null (alan hiç gönderilmez).
 */
export function sanitizeUrlForMeta(rawUrl: string, siteOrigin: string): string | null {
  let url: URL
  try {
    url = new URL(rawUrl, siteOrigin)
  } catch {
    return null
  }
  let origin: string
  try {
    origin = new URL(siteOrigin).origin
  } catch {
    return null
  }
  if (url.origin !== origin) return null
  if (isMetaSensitivePath(url.pathname)) return null

  const clean = new URL(url.pathname, origin)
  for (const key of META_URL_ALLOWED_PARAMS) {
    const value = url.searchParams.get(key)
    if (value === null) continue
    if (SENSITIVE_VALUE_RES.some((re) => re.test(value))) continue
    clean.searchParams.set(key, value.slice(0, 200))
  }
  return clean.toString()
}
