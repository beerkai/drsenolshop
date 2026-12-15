// ═══════════════════════════════════════════════════════════════
// Marka çözümleme — önce env (NEXT_PUBLIC_BRAND), sonra host
// Sunucu ve istemci aynı fonksiyonu kullanır; istemci host'u window'dan alır.
// ═══════════════════════════════════════════════════════════════

import { type BrandId, isBrandId } from './types'

function normalizeHost(host: string): string {
  return host.split(':')[0].trim().toLowerCase()
}

function brandFromHost(host: string | null | undefined): BrandId | null {
  if (!host) return null
  const h = normalizeHost(host)
  if (h === 'goldylium.com' || h.endsWith('.goldylium.com')) return 'goldylium'
  if (h === 'drsenol.shop' || h.endsWith('.drsenol.shop')) return 'drsenol'
  if (h === 'localhost' || h.endsWith('.localhost')) return null
  if (h.includes('goldylium')) return 'goldylium'
  return null
}

function brandFromEnv(): BrandId | null {
  const raw = process.env.NEXT_PUBLIC_BRAND?.trim().toLowerCase()
  return isBrandId(raw) ? raw : null
}

/** Aktif mağaza markası. Varsayılan: drsenol.shop davranışı (drsenol). */
export function getBrand(host?: string | null): BrandId {
  const fromEnv = brandFromEnv()
  if (fromEnv) return fromEnv

  const resolvedHost =
    host ??
    (typeof window !== 'undefined' ? window.location.hostname : null)

  const fromHost = brandFromHost(resolvedHost)
  if (fromHost) return fromHost

  return 'drsenol'
}

export { getBrandConfig } from './config'