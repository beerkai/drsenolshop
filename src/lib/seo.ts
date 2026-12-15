// ═══════════════════════════════════════════════════════════════
// Canonical her zaman drsenol.shop (getSiteUrl).
// drsenolnaturalhoney.shop ve lab.* bu origin'e işaret eder.
// ═══════════════════════════════════════════════════════════════

import type { Metadata } from 'next'
import { getBrand } from './brand/get-brand'
import { getSiteUrl } from './site-url'

/** Varsayılan paylaşım görseli — public/ altında statik dosya. */
export const DEFAULT_OG_IMAGE_PATH = '/banners/og-default_1200x630.jpg'

const DEFAULT_OG_IMAGE_ALT =
  'Saitabat çayırında ham bal ve Dr. Şenol vitrin hero görseli.'

export function absoluteSiteUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${getSiteUrl()}${normalized}`
}

function defaultOgImagePath(): string {
  return getBrand() === 'goldylium'
    ? '/banners/category-goldylium_1280.webp'
    : DEFAULT_OG_IMAGE_PATH
}

function defaultOgImageAlt(): string {
  return getBrand() === 'goldylium' ? 'Goldylium parfüm seçkisi' : DEFAULT_OG_IMAGE_ALT
}

export function defaultOgImages(): NonNullable<Metadata['openGraph']>['images'] {
  return [
    {
      url: absoluteSiteUrl(defaultOgImagePath()),
      alt: defaultOgImageAlt(),
    },
  ]
}

type OgImageEntry = string | { url: string | URL; alt?: string; width?: number; height?: number }

function toAbsoluteOgEntry(entry: OgImageEntry): string | { url: string; alt?: string; width?: number; height?: number } {
  if (typeof entry === 'string') {
    const trimmed = entry.trim()
    if (!trimmed) return entry
    return trimmed.startsWith('http') ? trimmed : absoluteSiteUrl(trimmed)
  }
  const raw = entry.url
  const urlStr = typeof raw === 'string' ? raw : raw.toString()
  const url = urlStr.startsWith('http') ? urlStr : absoluteSiteUrl(urlStr)
  return { ...entry, url }
}

function normalizeOgImageEntries(images: unknown): OgImageEntry[] {
  if (!images) return []
  const list = Array.isArray(images) ? images : [images]
  return list.filter((entry): entry is OgImageEntry => {
    if (typeof entry === 'string') return entry.trim().length > 0
    if (entry && typeof entry === 'object' && 'url' in entry) {
      const url = (entry as { url: unknown }).url
      return typeof url === 'string' ? url.trim().length > 0 : url instanceof URL
    }
    return false
  })
}

function resolveOgImageList(images: unknown): NonNullable<Metadata['openGraph']>['images'] {
  const usable = normalizeOgImageEntries(images).map((entry) => toAbsoluteOgEntry(entry))
  return usable.length > 0 ? usable : defaultOgImages()
}

function twitterImagesFromOg(
  images: NonNullable<Metadata['openGraph']>['images'],
): string[] {
  const list = Array.isArray(images) ? images : images ? [images] : []
  const urls: string[] = []
  for (const entry of list) {
    if (typeof entry === 'string') {
      urls.push(entry.startsWith('http') ? entry : absoluteSiteUrl(entry))
    } else if (entry && typeof entry === 'object' && 'url' in entry && typeof entry.url === 'string') {
      const u = entry.url
      urls.push(u.startsWith('http') ? u : absoluteSiteUrl(u))
    }
    if (urls.length > 0) break
  }
  return urls.length > 0 ? urls : [absoluteSiteUrl(defaultOgImagePath())]
}

export function withSocialSharing(meta: Metadata = {}): Metadata {
  const openGraphIn =
    meta.openGraph && typeof meta.openGraph === 'object' ? meta.openGraph : {}
  const images = resolveOgImageList(openGraphIn.images)
  const twitterIn = meta.twitter && typeof meta.twitter === 'object' ? meta.twitter : {}

  return {
    ...meta,
    openGraph: {
      ...openGraphIn,
      images,
    },
    twitter: {
      ...twitterIn,
      card: 'summary_large_image',
      images: twitterImagesFromOg(images),
    },
  }
}

/** Layout şablonu `%s · Dr. Şenol` ekler; sayfa başlığındaki marka eki çift yazılmasın. */
export function pageTitle(title: string): string {
  return title
    .replace(/\s*[|·]\s*Dr\.?\s*Şenol(?:\s+Shop)?\s*$/iu, '')
    .trim()
}

function withoutBrandSuffix(title: Metadata['title']): Metadata['title'] {
  if (typeof title === 'string') return pageTitle(title)
  if (title && typeof title === 'object' && 'absolute' in title && typeof title.absolute === 'string') {
    return { ...title, absolute: pageTitle(title.absolute) }
  }
  return title
}

export function canonicalUrl(path: string): string {
  const base = getSiteUrl()
  if (!path || path === '/') return base
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

export function withCanonical(path: string, meta: Metadata = {}): Metadata {
  const url = canonicalUrl(path)
  const withSocial = withSocialSharing(meta)
  const openGraph =
    withSocial.openGraph && typeof withSocial.openGraph === 'object'
      ? withSocial.openGraph
      : {}

  return {
    ...withSocial,
    title: withoutBrandSuffix(withSocial.title),
    alternates: {
      ...(typeof meta.alternates === 'object' ? meta.alternates : {}),
      canonical: url,
    },
    openGraph: {
      ...openGraph,
      url,
      siteName:
        (typeof openGraph.siteName === 'string' ? openGraph.siteName : undefined) ??
        (getBrand() === 'goldylium' ? 'Goldylium' : 'Dr. Şenol'),
      locale: 'tr_TR',
    },
  }
}