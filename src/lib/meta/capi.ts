// ═══════════════════════════════════════════════════════════════
// Meta Conversions API — yalnız SUNUCU
// ─ Erişim anahtarı URL'de değil, POST gövdesinde gider (URL kayıtlarına
//   düşmesin). Hata metinlerinden anahtar temizlenir.
// ─ Zaman aşımı + yeniden denenebilir hata ayrımı; çağıran asla throw almaz.
// ═══════════════════════════════════════════════════════════════

import type { CapiConfig } from '@/lib/meta/config'
import type { MetaCustomData, MetaServerEventName } from '@/lib/meta/events'

export interface CapiUserData {
  client_ip_address?: string
  client_user_agent?: string
  fbp?: string
  fbc?: string
}

export interface CapiServerEvent {
  event_name: MetaServerEventName
  event_time: number
  event_id: string
  action_source: 'website'
  event_source_url: string
  user_data: CapiUserData
  custom_data: MetaCustomData
}

export type CapiSendResult =
  | { ok: true; eventsReceived: number }
  | { ok: false; retryable: boolean; error: string; status?: number }

const FBP_RE = /^fb\.[0-2]\.\d{10,16}\.\d{1,32}$/
const FBC_RE = /^fb\.[0-2]\.\d{10,16}\.[A-Za-z0-9_-]{10,500}$/

export function normalizeFbp(raw: string | null | undefined): string | undefined {
  const v = raw?.trim()
  return v && FBP_RE.test(v) ? v : undefined
}

export function normalizeFbc(raw: string | null | undefined): string | undefined {
  const v = raw?.trim()
  return v && FBC_RE.test(v) ? v : undefined
}

export function readCookie(cookieHeader: string | null | undefined, name: string): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx < 0) continue
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim())
      } catch {
        return null
      }
    }
  }
  return null
}

/** Yalnız eşleştirme için gereken asgari alanlar; boş alanlar düşülür. */
export function buildCapiUserData(input: {
  ip: string | null
  userAgent: string | null
  cookieHeader: string | null
}): CapiUserData {
  const data: CapiUserData = {}
  if (input.ip) data.client_ip_address = input.ip
  const ua = input.userAgent?.trim()
  if (ua) data.client_user_agent = ua.slice(0, 512)
  const fbp = normalizeFbp(readCookie(input.cookieHeader, '_fbp'))
  if (fbp) data.fbp = fbp
  const fbc = normalizeFbc(readCookie(input.cookieHeader, '_fbc'))
  if (fbc) data.fbc = fbc
  return data
}

export function redactSecrets(text: string, secret?: string): string {
  let out = text.replace(/access_token=[^&\s"]+/gi, 'access_token=[REDACTED]')
  if (secret && secret.length >= 8) out = out.split(secret).join('[REDACTED]')
  return out.slice(0, 300)
}

export async function sendCapiEvents(
  config: CapiConfig,
  events: CapiServerEvent[],
  opts: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<CapiSendResult> {
  const fetchImpl = opts.fetchImpl ?? fetch
  const url = `${config.baseUrl}/${config.graphApiVersion}/${config.pixelId}/events`
  const body: Record<string, unknown> = { data: events, access_token: config.accessToken }
  if (config.testEventCode) body.test_event_code = config.testEventCode

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 5000)
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    })
    const text = await res.text().catch(() => '')
    if (res.ok) {
      let received = 0
      try {
        received = Number((JSON.parse(text) as { events_received?: unknown }).events_received) || 0
      } catch {
        received = 0
      }
      if (received >= events.length) return { ok: true, eventsReceived: received }
      return { ok: false, retryable: true, status: res.status, error: 'events_received eksik' }
    }
    const retryable = res.status === 429 || res.status >= 500
    let message = `HTTP ${res.status}`
    try {
      const err = (JSON.parse(text) as { error?: { message?: string; code?: number } }).error
      if (err?.message) message += `: ${err.message}`
    } catch {
      // gövde JSON değil
    }
    return { ok: false, retryable, status: res.status, error: redactSecrets(message, config.accessToken) }
  } catch (err) {
    const aborted = (err as Error).name === 'AbortError'
    return {
      ok: false,
      retryable: true,
      error: aborted ? 'zaman aşımı' : redactSecrets(`ağ hatası: ${(err as Error).message}`, config.accessToken),
    }
  } finally {
    clearTimeout(timer)
  }
}
