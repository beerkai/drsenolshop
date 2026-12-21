// ═══════════════════════════════════════════════════════════════
// Çerez tercihi — tarayıcı okuma/yazma (analitik + pazarlama kapısı)
// ─ Kaynak: ds_consent çerezi (sunucu da okur)
// ─ Eski localStorage 'cookie-consent' yalnız analitik olarak okunur;
//   pazarlama iznine asla dönüştürülmez.
// ═══════════════════════════════════════════════════════════════

import {
  CONSENT_CHANGED_EVENT,
  CONSENT_COOKIE_MAX_AGE_SECONDS,
  CONSENT_COOKIE_NAME,
  CONSENT_OPEN_PREFERENCES_EVENT,
  CONSENT_POLICY_VERSION,
  LEGACY_CONSENT_STORAGE_KEY,
  consentFromLegacyValue,
  hasAnalyticsConsent,
  hasMarketingConsent,
  isCurrentConsent,
  readConsentFromCookieHeader,
  serializeConsent,
  type ConsentSource,
  type ConsentState,
} from '@/lib/consent'

export function readConsentState(): ConsentState | null {
  if (typeof document === 'undefined') return null
  const fromCookie = readConsentFromCookieHeader(document.cookie)
  if (fromCookie) return fromCookie
  try {
    return consentFromLegacyValue(window.localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY))
  } catch {
    return null
  }
}

/** Bant gösterilmeli mi? Geçerli sürümde karar yoksa evet. */
export function needsConsentDecision(): boolean {
  return !isCurrentConsent(readConsentState())
}

export function hasOptionalAnalyticsConsent(): boolean {
  return hasAnalyticsConsent(readConsentState())
}

export function hasMarketingConsentNow(): boolean {
  return hasMarketingConsent(readConsentState())
}

function writeConsentCookie(state: ConsentState): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie =
    `${CONSENT_COOKIE_NAME}=${serializeConsent(state)}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`
}

async function recordOnServer(
  choice: { analytics: boolean; marketing: boolean; source: ConsentSource },
  previousSubjectId: string | null,
): Promise<{ recorded: boolean; subjectId: string | null }> {
  // Pazarlama hiç verilmediyse sunucuya kayıt/kimlik gerekmez.
  if (!choice.marketing && !previousSubjectId) return { recorded: true, subjectId: null }
  try {
    const res = await fetch('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ ...choice, version: CONSENT_POLICY_VERSION }),
    })
    if (!res.ok) return { recorded: false, subjectId: null }
    const data = (await res.json()) as { subjectId?: unknown }
    return { recorded: true, subjectId: typeof data.subjectId === 'string' ? data.subjectId : null }
  } catch {
    return { recorded: false, subjectId: null }
  }
}

/**
 * Geri çekme sunucuya yazılamadıysa çerezde kimlik kalır (m=0); sonraki
 * sayfa açılışında yeniden denenir. O ana kadar da sunucu gönderimi
 * yapılmaz: tarayıcı kapısı kapalı, sipariş anında izin çerezi m=0.
 */
export async function syncPendingWithdrawal(): Promise<void> {
  const state = readConsentState()
  if (!state || state.marketing || !state.subjectId || !isCurrentConsent(state)) return
  const res = await recordOnServer(
    { analytics: state.analytics, marketing: false, source: 'withdraw' },
    state.subjectId,
  )
  if (!res.recorded) return
  const latest = readConsentState()
  if (latest && latest.decidedAt === state.decidedAt) writeConsentCookie({ ...latest, subjectId: null })
}

/**
 * Kullanıcı kararını yazar ve yayınlar. Pazarlama verildiyse sunucuya kayıt
 * düşer; geri çekmede aynı kimliğe "kapalı" kaydı eklenir ve kimlik silinir.
 */
export async function saveConsentChoice(choice: {
  analytics: boolean
  marketing: boolean
  source: ConsentSource
}): Promise<ConsentState> {
  const previous = readConsentState()
  const previousSubjectId = previous?.subjectId ?? null

  // Tarayıcı kapısı hemen güncellenir (m=0): ret/geri çekme sunucuyu beklemez.
  // Kimlik, geri çekmenin aynı kayda yazılabilmesi için sunucu yanıtına kadar kalır.
  const immediate: ConsentState = {
    version: CONSENT_POLICY_VERSION,
    analytics: choice.analytics,
    marketing: choice.marketing,
    subjectId: previousSubjectId,
    decidedAt: Date.now(),
  }
  writeConsentCookie(immediate)
  try {
    window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY)
  } catch {
    // sessiz
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: immediate }))

  const { recorded: serverRecorded, subjectId } = await recordOnServer(choice, previousSubjectId)

  const latest = readConsentState()
  // Bu arada kullanıcı fikir değiştirdiyse eski cevabı yazma.
  if (!latest || latest.decidedAt !== immediate.decidedAt) return latest ?? immediate
  if (!choice.marketing) {
    if (!latest.subjectId || !serverRecorded) return latest
    const cleared: ConsentState = { ...immediate, subjectId: null }
    writeConsentCookie(cleared)
    return cleared
  }
  if (!subjectId || subjectId === latest.subjectId) return latest
  const recorded: ConsentState = { ...immediate, subjectId }
  writeConsentCookie(recorded)
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: recorded }))
  return recorded
}

/** Footer / politika sayfasındaki "Çerez tercihleri" bağlantısı. */
export function openConsentPreferences(): void {
  window.dispatchEvent(new CustomEvent(CONSENT_OPEN_PREFERENCES_EVENT))
}
