// ═══════════════════════════════════════════════════════════════
// Çerez / izin modeli — istemci ve sunucu ortak (DOM'a dokunmaz)
// ─ Zorunlu: her zaman açık, tercih yalnız kaydı saklar
// ─ Analitik (Plausible): ilk açılışta kapalı
// ─ Pazarlama (Meta Pixel + Conversions API): ilk açılışta kapalı,
//   analitik izninden ASLA türetilmez
// ─ Çerez: ds_consent — yalnız tercih + (pazarlama izni varsa) izin
//   kaydı kimliği. Sunucu kimliği DB kaydıyla doğrular; bayraklara güvenmez.
// ═══════════════════════════════════════════════════════════════

/** Pazarlama kategorisi bu sürümle eklendi; eski kayıtlar yeniden sorulur. */
export const CONSENT_POLICY_VERSION = '2026-12-21'

export const CONSENT_COOKIE_NAME = 'ds_consent'
/** 6 ay — süre dolunca bant yeniden sorar. */
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 182

/** Eski bant: localStorage 'cookie-consent' = 'accepted' | 'rejected' (yalnız analitik). */
export const LEGACY_CONSENT_STORAGE_KEY = 'cookie-consent'

export const CONSENT_CHANGED_EVENT = 'cookie-consent-changed'
export const CONSENT_OPEN_PREFERENCES_EVENT = 'cookie-consent-open'

/** resync: tarayıcıda kayıtlı karar sunucuya ulaşmamıştı, sonraki sayfada yeniden gönderildi. */
export type ConsentSource = 'banner_accept_all' | 'banner_reject_all' | 'preferences' | 'withdraw' | 'resync'

export interface ConsentState {
  version: string
  analytics: boolean
  marketing: boolean
  /** consent_records.subject_id — yalnız pazarlama izni sunucuya kaydedildiyse */
  subjectId: string | null
  /** Karar zamanı (ms) */
  decidedAt: number
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value)
}

export function serializeConsent(state: ConsentState): string {
  const params = new URLSearchParams()
  params.set('v', state.version)
  params.set('a', state.analytics ? '1' : '0')
  params.set('m', state.marketing ? '1' : '0')
  if (state.subjectId && isUuid(state.subjectId)) params.set('s', state.subjectId)
  params.set('t', String(Math.floor(state.decidedAt)))
  return encodeURIComponent(params.toString())
}

export function parseConsentCookieValue(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null
  let decoded: string
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    return null
  }
  const params = new URLSearchParams(decoded)
  const version = params.get('v')
  const a = params.get('a')
  const m = params.get('m')
  if (!version || (a !== '0' && a !== '1') || (m !== '0' && m !== '1')) return null
  const s = params.get('s')
  const t = Number(params.get('t'))
  return {
    version,
    analytics: a === '1',
    marketing: m === '1',
    subjectId: isUuid(s) ? s : null,
    decidedAt: Number.isFinite(t) && t > 0 ? t : 0,
  }
}

/** Cookie başlığından (sunucu) veya document.cookie'den (istemci) ds_consent değeri. */
export function readConsentFromCookieHeader(cookieHeader: string | null | undefined): ConsentState | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx < 0) continue
    const name = part.slice(0, idx).trim()
    if (name === CONSENT_COOKIE_NAME) return parseConsentCookieValue(part.slice(idx + 1).trim())
  }
  return null
}

/** Geçerli sürümde verilmiş karar mı? Değilse bant yeniden açılır. */
export function isCurrentConsent(state: ConsentState | null): state is ConsentState {
  return state !== null && state.version === CONSENT_POLICY_VERSION
}

/**
 * Eski analitik kararı: yalnız analitik tercihi taşınır.
 * Pazarlama her zaman kapalıdır; sürüm eski kaldığı için bant yeniden sorar.
 */
export function consentFromLegacyValue(legacy: string | null | undefined): ConsentState | null {
  if (legacy !== 'accepted' && legacy !== 'rejected') return null
  return {
    version: 'legacy',
    analytics: legacy === 'accepted',
    marketing: false,
    subjectId: null,
    decidedAt: 0,
  }
}

/** Geçerli sürümde pazarlama izni var mı? (tarayıcı tarafı kapı) */
export function hasMarketingConsent(state: ConsentState | null): boolean {
  return isCurrentConsent(state) && state.marketing
}

/** Analitik izni — eski sürümde verilen analitik kararı yeni karar gelene kadar geçerli. */
export function hasAnalyticsConsent(state: ConsentState | null): boolean {
  return state !== null && state.analytics
}
