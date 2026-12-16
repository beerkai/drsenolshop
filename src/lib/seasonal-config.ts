// Sezon / kampanya env listeleri — slug başına virgülle

function readEnv(name: string): string | undefined {
  const v = process.env[name]?.trim()
  return v ? v : undefined
}

export function parseSlugListFromEnv(envName: string, defaults: string[]): string[] {
  const raw = readEnv(envName)
  if (!raw) return [...defaults]
  const items = raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return items.length > 0 ? items : [...defaults]
}

const DEFAULT_SECKI_EXCLUDE = ['wild-saffron-blend']
// 15.12.2026: yılbaşı %30 tüm ürünlere; varsayılan hariç liste boş.
const DEFAULT_CAMPAIGN_EXCLUDE: string[] = []
const DEFAULT_BUNDLE_SLUGS = [
  'signature-collection-6-in-1',
  'signature-collection-7-in-1',
  'botanik-uclu',
  'kovan-ikilisi',
  'orman-ikilisi',
  'kis-isigi-yilbasi',
]

export function getSeckiExcludeSlugs(): string[] {
  return parseSlugListFromEnv('NEXT_PUBLIC_SECKI_EXCLUDE_SLUGS', DEFAULT_SECKI_EXCLUDE)
}

export function getCampaignExcludeSlugs(): string[] {
  return parseSlugListFromEnv('NEXT_PUBLIC_CAMPAIGN_EXCLUDE_SLUGS', DEFAULT_CAMPAIGN_EXCLUDE)
}

export function getBundleProductSlugs(): string[] {
  return parseSlugListFromEnv('NEXT_PUBLIC_BUNDLE_SLUGS', DEFAULT_BUNDLE_SLUGS)
}

export function isCampaignExcludedSlug(slug: string | null | undefined): boolean {
  if (!slug) return false
  return getCampaignExcludeSlugs().includes(slug.trim().toLowerCase())
}

export function isBundleProductSlug(slug: string | null | undefined): boolean {
  if (!slug) return false
  return getBundleProductSlugs().includes(slug.trim().toLowerCase())
}