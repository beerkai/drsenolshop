// ═══════════════════════════════════════════════════════════════
// Meta ölçüm yapılandırması — tek merkez
// ─ Varsayılan: KAPALI. Açmak için açık bayrak gerekir.
// ─ Tarayıcı:  NEXT_PUBLIC_META_PIXEL_ID + NEXT_PUBLIC_META_PIXEL_ENABLED=1
// ─ Sunucu:    META_CAPI_ENABLED=1 + META_CAPI_ACCESS_TOKEN (yalnız sunucu)
// ─ META_TEST_EVENT_CODE ve META_GRAPH_API_BASE_URL canlıda yok sayılır.
// ═══════════════════════════════════════════════════════════════

const PIXEL_ID_RE = /^\d{6,20}$/
const GRAPH_VERSION_RE = /^v\d{1,3}\.\d$/
const DEFAULT_GRAPH_API_VERSION = 'v24.0'
const DEFAULT_GRAPH_API_BASE_URL = 'https://graph.facebook.com'

function flagOn(raw: string | undefined): boolean {
  const v = raw?.trim().toLowerCase()
  return v === '1' || v === 'true' || v === 'on'
}

/** NEXT_PUBLIC_* değerleri derlemede gömülür; statik erişim şart. */
export function getMetaPixelId(): string | null {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()
  return id && PIXEL_ID_RE.test(id) ? id : null
}

export function isMetaPixelEnabled(): boolean {
  return flagOn(process.env.NEXT_PUBLIC_META_PIXEL_ENABLED) && getMetaPixelId() !== null
}

/** Canlı deploy (PayTR ile aynı ölçüt). */
export function isLiveDeployment(): boolean {
  if (process.env.VERCEL_ENV === 'production') return true
  if (process.env.CLOUDFLARE_ENV?.trim() === 'production') return true
  return false
}

export interface CapiConfig {
  pixelId: string
  accessToken: string
  graphApiVersion: string
  baseUrl: string
  /** Yalnız canlı dışı ortamda dolu olabilir. */
  testEventCode: string | null
  /** Taklit uç noktaya mı gidiyor (yalnız canlı dışı) */
  usingMockEndpoint: boolean
}

export type CapiConfigResult =
  | { ok: true; config: CapiConfig }
  | { ok: false; reason: 'disabled' | 'missing_pixel_id' | 'missing_token' | 'preview_without_test_target' }

/**
 * Sunucu ölçümü yapılandırması. Anahtar eksikse ölçüm sessizce kapalıdır;
 * sipariş/ödeme akışı bundan etkilenmez.
 */
export function getCapiConfig(): CapiConfigResult {
  if (!flagOn(process.env.META_CAPI_ENABLED)) return { ok: false, reason: 'disabled' }
  const pixelId = getMetaPixelId()
  if (!pixelId) return { ok: false, reason: 'missing_pixel_id' }
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim()
  if (!accessToken) return { ok: false, reason: 'missing_token' }

  const live = isLiveDeployment()
  const versionRaw = process.env.META_GRAPH_API_VERSION?.trim()
  const graphApiVersion = versionRaw && GRAPH_VERSION_RE.test(versionRaw) ? versionRaw : DEFAULT_GRAPH_API_VERSION

  const baseOverride = live ? undefined : process.env.META_GRAPH_API_BASE_URL?.trim()
  const baseUrl = (baseOverride || DEFAULT_GRAPH_API_BASE_URL).replace(/\/$/, '')
  const usingMockEndpoint = baseUrl !== DEFAULT_GRAPH_API_BASE_URL

  const testEventCode = live ? null : process.env.META_TEST_EVENT_CODE?.trim() || null

  // Önizleme/yerel ortam gerçek veri setine "gerçek" olay basmaz:
  // ya taklit uç nokta ya da Meta Test Events kodu gerekir.
  if (!live && !usingMockEndpoint && !testEventCode) {
    return { ok: false, reason: 'preview_without_test_target' }
  }

  return {
    ok: true,
    config: { pixelId, accessToken, graphApiVersion, baseUrl, testEventCode, usingMockEndpoint },
  }
}
