// ═══════════════════════════════════════════════════════════════
// Mağaza ana menüsü — etiketler sabit, Ballar altı DB kategorilerinden
// ═══════════════════════════════════════════════════════════════

import { getAllCategories } from '@/lib/categories'
import { routing } from '@/i18n/routing'

export const HONEY_CATALOG_ROOT_SLUG = 'ari-urunleri-bal'
export const BEE_PRODUCTS_SLUG = 'ari-urunleri'
export const SIGNATURE_SLUG = 'signature'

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

/** Bal alt menüsü — `ari-urunleri-bal` altındaki aktif kategoriler. */
export async function getHoneyNavChildren(): Promise<SiteNavChildLink[]> {
  const all = await getAllCategories()
  const balRoot = all.find((c) => c.slug === HONEY_CATALOG_ROOT_SLUG)
  if (!balRoot) {
    return [{ label: 'Ham ballar', href: `/kategori/${HONEY_CATALOG_ROOT_SLUG}` }]
  }

  let children = all
    .filter((c) => c.parent_id === balRoot.id)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name, 'tr'))

  if (children.length === 0) {
    const ariRoot = all.find((c) => c.slug === BEE_PRODUCTS_SLUG)
    children = all
      .filter(
        (c) =>
          c.parent_id === ariRoot?.id &&
          (c.slug === HONEY_CATALOG_ROOT_SLUG || c.slug.includes('bal')),
      )
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name, 'tr'))
  }

  if (children.length === 0) {
    return [{ label: categoryDisplayName(balRoot.name), href: `/kategori/${balRoot.slug}` }]
  }

  return children.map((c) => ({
    label: categoryDisplayName(c.name),
    href: `/kategori/${c.slug}`,
  }))
}

export function buildStorefrontNav(
  honeyChildren: SiteNavChildLink[],
  locale: string,
): SiteNavItem[] {
  const mapChildren = (items: SiteNavChildLink[]) =>
    items.map((item) => ({ ...item, href: localizeHref(item.href, locale) }))

  if (locale === 'en') {
    return [
      {
        id: 'ballar',
        label: 'Honeys',
        href: localizeHref(`/kategori/${HONEY_CATALOG_ROOT_SLUG}`, locale),
        children: mapChildren(honeyChildren),
      },
      {
        id: 'ari-urunleri',
        label: 'Bee products',
        href: localizeHref(`/kategori/${BEE_PRODUCTS_SLUG}`, locale),
      },
      {
        id: 'signature',
        label: 'Signature',
        href: localizeHref(`/kategori/${SIGNATURE_SLUG}`, locale),
        lang: 'en',
      },
      { id: 'hikaye', label: 'Our story', href: localizeHref('/hikaye', locale) },
      { id: 'analizler', label: 'Lab reports', href: localizeHref('/analizler', locale) },
    ]
  }

  return [
    {
      id: 'ballar',
      label: 'Ballar',
      href: localizeHref(`/kategori/${HONEY_CATALOG_ROOT_SLUG}`, locale),
      children: mapChildren(honeyChildren),
    },
    {
      id: 'ari-urunleri',
      label: 'Arı ürünleri',
      href: localizeHref(`/kategori/${BEE_PRODUCTS_SLUG}`, locale),
    },
    {
      id: 'signature',
      label: 'Signature',
      href: localizeHref(`/kategori/${SIGNATURE_SLUG}`, locale),
      lang: 'en',
    },
    { id: 'hikaye', label: 'Hikâyemiz', href: localizeHref('/hikaye', locale) },
    { id: 'analizler', label: 'Analizler', href: localizeHref('/analizler', locale) },
  ]
}