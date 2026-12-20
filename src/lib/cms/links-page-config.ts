// ═══════════════════════════════════════════════════════════════
// Links sayfası yapılandırması — DB + statik varsayılan
// ═══════════════════════════════════════════════════════════════

import { cache } from 'react'
import { getSiteSetting, setSiteSetting } from '@/lib/site-settings'
import type { LinksFeaturedItemConfig, LinksPageConfig } from '@/types/links-page'

export const LINKS_PAGE_SETTINGS_KEY = 'links_page'

export const DEFAULT_LINKS_FEATURED_ITEMS: LinksFeaturedItemConfig[] = [
  {
    slug: 'matcha-blend',
    subtitle: 'Hafif otsu · Çiçek balı ve matcha',
  },
  {
    slug: 'kestane-bali',
    subtitle: 'Yoğun aromalı · Hafif buruk',
  },
  {
    slug: 'superblend-5',
    subtitle: 'Beş farklı arı ürünü',
  },
  {
    slug: 'klasik-tanisma-paketi',
    subtitle: 'Üç farklı bal',
  },
]

export const defaultLinksPageConfig: LinksPageConfig = {
  sectionTitle: 'Videoda gördüklerin',
  maxItems: 8,
  hideOutOfStock: false,
  items: DEFAULT_LINKS_FEATURED_ITEMS,
}

function coerceConfig(raw: Partial<LinksPageConfig> | null | undefined): LinksPageConfig {
  const base = defaultLinksPageConfig
  if (!raw || typeof raw !== 'object') return { ...base, items: [...base.items] }

  let items: LinksFeaturedItemConfig[] = [...base.items]
  if (Array.isArray(raw.items)) {
    const parsed: LinksFeaturedItemConfig[] = []
    for (const row of raw.items) {
      if (!row || typeof row !== 'object') continue
      const slug = typeof row.slug === 'string' ? row.slug.trim().toLowerCase() : ''
      const subtitle = typeof row.subtitle === 'string' ? row.subtitle.trim() : ''
      const productId =
        typeof row.productId === 'string' && row.productId.trim() ? row.productId.trim() : undefined
      if (!slug) continue
      parsed.push({ slug, subtitle, ...(productId ? { productId } : {}) })
    }
    if (parsed.length > 0) items = parsed
  }

  const maxItemsRaw = typeof raw.maxItems === 'number' ? raw.maxItems : Number(raw.maxItems)
  const maxItems = Number.isFinite(maxItemsRaw)
    ? Math.min(12, Math.max(1, Math.round(maxItemsRaw)))
    : base.maxItems

  return {
    sectionTitle:
      typeof raw.sectionTitle === 'string' && raw.sectionTitle.trim()
        ? raw.sectionTitle.trim()
        : base.sectionTitle,
    maxItems,
    hideOutOfStock: raw.hideOutOfStock === true,
    items: items.length > 0 ? items : [...base.items],
  }
}

export const getLinksPageConfig = cache(async (): Promise<LinksPageConfig> => {
  const stored = await getSiteSetting<LinksPageConfig>(LINKS_PAGE_SETTINGS_KEY)
  return coerceConfig(stored)
})

export async function setLinksPageConfig(config: LinksPageConfig): Promise<boolean> {
  const safe = coerceConfig(config)
  return setSiteSetting(LINKS_PAGE_SETTINGS_KEY, safe as unknown as Record<string, unknown>)
}