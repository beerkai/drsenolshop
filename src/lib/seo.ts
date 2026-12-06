// ═══════════════════════════════════════════════════════════════
// Canonical her zaman drsenol.shop (getSiteUrl).
// drsenolnaturalhoney.shop ve lab.* bu origin'e işaret eder.
// ═══════════════════════════════════════════════════════════════

import type { Metadata } from 'next'
import { getSiteUrl } from './site-url'

export function canonicalUrl(path: string): string {
  const base = getSiteUrl()
  if (!path || path === '/') return base
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

export function withCanonical(path: string, meta: Metadata = {}): Metadata {
  const url = canonicalUrl(path)
  const openGraph = meta.openGraph
  return {
    ...meta,
    alternates: {
      ...(typeof meta.alternates === 'object' ? meta.alternates : {}),
      canonical: url,
    },
    openGraph: {
      ...(openGraph && typeof openGraph === 'object' ? openGraph : {}),
      url,
      siteName: 'Dr. Şenol',
      locale: 'tr_TR',
    },
  }
}
