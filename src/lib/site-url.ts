// ═══════════════════════════════════════════════════════════════
// Site origin tek kaynak
// ─ NEXT_PUBLIC_SITE_URL env'inden okur, yoksa https://drsenol.shop (canonical)
// ─ Eski alan adları (ör. drsenolnaturalhoney.shop) kullanılmaz; Vercel redirect ile yönlendirilir
// ─ Tüm metadataBase, sitemap, robots, JSON-LD, legal-info bunu kullanır
// ─ Domain değişirse sadece env değiştir
// ═══════════════════════════════════════════════════════════════

import { getBrand } from '@/lib/brand/get-brand'

const DRSENOL_SITE_DEFAULT = 'https://drsenol.shop'
const GOLDYLIUM_SITE_DEFAULT = 'https://goldylium.com'

function normalizeOrigin(url: string): string {
  return url.replace(/\/$/, '')
}

/** Paylaşılan preview env'de drsenol.shop yazılmışsa goldylium canonical'ı ezmesin. */
export function isDrSenolStorefrontHost(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase()
    return host === 'drsenol.shop' || host.endsWith('.drsenol.shop')
  } catch {
    return false
  }
}

export function getSiteUrl(): string {
  const brand = getBrand()

  if (brand === 'goldylium') {
    const goldyliumEnv = process.env.NEXT_PUBLIC_GOLDYLIUM_SITE_URL?.trim()
    if (goldyliumEnv) return normalizeOrigin(goldyliumEnv)

    const shared = process.env.NEXT_PUBLIC_SITE_URL?.trim()
    if (shared && !isDrSenolStorefrontHost(normalizeOrigin(shared))) {
      return normalizeOrigin(shared)
    }

    return GOLDYLIUM_SITE_DEFAULT
  }

  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return normalizeOrigin(explicit)
  return DRSENOL_SITE_DEFAULT
}

const DEFAULT_ADMIN_ORIGIN = 'https://lab.drsenol.shop'

/**
 * Yönetim paneli origin'i. Mağaza (drsenol.shop) /admin isteğini ana sayfaya
 * çevirir; panel yalnız ADMIN_HOSTS'taki host'ta açılır. Telegram "Panelde aç"
 * bu adresi kullanır. ADMIN_HOSTS virgüllüyse ilk host esas alınır.
 */
export function getAdminUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_ADMIN_URL?.trim() || process.env.ADMIN_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')

  const firstHost = process.env.ADMIN_HOSTS
    ?.split(',')
    .map((host) => host.trim())
    .find(Boolean)

  if (!firstHost) return DEFAULT_ADMIN_ORIGIN
  if (firstHost.startsWith('http://') || firstHost.startsWith('https://')) {
    return firstHost.replace(/\/$/, '')
  }
  return `https://${firstHost}`
}
