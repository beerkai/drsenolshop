// ═══════════════════════════════════════════════════════════════
// Mağaza ana menüsü — etiketler sabit, linkler DB kategori ağacından
// ═══════════════════════════════════════════════════════════════

import { getAllCategories } from '@/lib/categories'
import { routing } from '@/i18n/routing'
import type { Category } from '@/types'

export const HONEY_CATALOG_ROOT_SLUG = 'bal'
export const SIGNATURE_SLUG = 'signature'

const BEE_PRODUCT_NAV_SLUGS = ['ari-sutu-polen', 'propolis'] as const
const COLLECTION_FALLBACK = '/koleksiyon'

export type SiteNavChildLink = {
  label: string
  href: string
}

export type SiteNavItem = {
  id: string
  label: string
  href: string
  lang?: 'en' | 'tr'
  children?: SiteNavChildLink[]
}

function localizeHref(href: string, locale: string): string {
  if (locale === routing.defaultLocale) return href
  if (href === '/') return `/${locale}`
  return `/${locale}${href}`
}

function categoryDisplayName(name: string): string {
  const parts = name.split('>').map((p) => p.trim()).filter(Boolean)
  return parts.length > 0 ? parts[parts.length - 1]! : name
}

/** Kategori yoksa koleksiyona düş — asla bilinen-olmayan slug üretme. */
function categoryPath(slug: string, all: Category[]): string {
  const row = all.find((c) => c.slug === slug && c.is_active)
  return row ? `/kategori/${slug}` : COLLECTION_FALLBACK
}

function sortCategories(a: Category, b: Category): number {
  return (
    (a.display_order ?? 0) - (b.display_order ?? 0) ||
    a.name.localeCompare(b.name, 'tr')
  )
}

function balSubcategoryLinks(all: Category[]): SiteNavChildLink[] {
  const bal = all.find((c) => c.slug === HONEY_CATALOG_ROOT_SLUG && c.is_active)
  if (!bal) return []

  return all
    .filter((c) => c.is_active && c.parent_id === bal.id)
    .sort(sortCategories)
    .map((c) => ({
      label: categoryDisplayName(c.name),
      href: `/kategori/${c.slug}`,
    }))
}

function beeProductLinks(all: Category[]): SiteNavChildLink[] {
  return BEE_PRODUCT_NAV_SLUGS.map((slug) => all.find((c) => c.slug === slug && c.is_active))
    .filter((c): c is Category => Boolean(c))
    .map((c) => ({
      label: categoryDisplayName(c.name),
      href: `/kategori/${c.slug}`,
    }))
}

export function buildStorefrontNav(all: Category[], locale: string): SiteNavItem[] {
  const loc = (href: string) => localizeHref(href, locale)
  const isEn = locale === 'en'

  const balHref = loc(categoryPath(HONEY_CATALOG_ROOT_SLUG, all))
  const balSubs = balSubcategoryLinks(all)

  let ballar: SiteNavItem
  if (balSubs.length > 0) {
    const viewAllLabel = isEn ? 'All honeys' : 'Tüm ballar'
    ballar = {
      id: 'ballar',
      label: isEn ? 'Honeys' : 'Ballar',
      href: balHref,
      children: [{ label: viewAllLabel, href: balHref }, ...balSubs.map((s) => ({ ...s, href: loc(s.href) }))],
    }
  } else {
    ballar = {
      id: 'ballar',
      label: isEn ? 'Honeys' : 'Ballar',
      href: balHref,
    }
  }

  const beeSubs = beeProductLinks(all)
  const ariLabel = isEn ? 'Bee products' : 'Arı ürünleri'
  let ariUrunleri: SiteNavItem
  if (beeSubs.length > 0) {
    ariUrunleri = {
      id: 'ari-urunleri',
      label: ariLabel,
      href: loc(beeSubs[0]!.href),
      children: beeSubs.map((s) => ({ ...s, href: loc(s.href) })),
    }
  } else {
    ariUrunleri = {
      id: 'ari-urunleri',
      label: ariLabel,
      href: loc(COLLECTION_FALLBACK),
    }
  }

  const signatureHref = loc(categoryPath(SIGNATURE_SLUG, all))

  return [
    ballar,
    ariUrunleri,
    {
      id: 'signature',
      label: 'Signature',
      href: signatureHref,
      lang: 'en',
    },
    { id: 'hikaye', label: isEn ? 'Our story' : 'Hikâyemiz', href: loc('/hikaye') },
    { id: 'analizler', label: isEn ? 'Lab reports' : 'Analizler', href: loc('/analizler') },
  ]
}

/** Sunucu header — tek çağrıda menü + DB doğrulaması. */
export async function resolveStorefrontNav(locale: string): Promise<SiteNavItem[]> {
  const all = await getAllCategories()
  return buildStorefrontNav(all, locale)
}

/** PR / debug — hedef href listesi (locale duyarlı). */
export function flattenNavTargets(nav: SiteNavItem[]): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = []
  for (const item of nav) {
    out.push({ label: item.label, href: item.href })
    for (const child of item.children ?? []) {
      out.push({ label: `↳ ${child.label}`, href: child.href })
    }
  }
  return out
}