// ═══════════════════════════════════════════════════════════════
// Meta ürün kataloğu CSV — vitrin fiyat/stok mantığı ile (tek kaynak)
// ═══════════════════════════════════════════════════════════════

import { getCampaignConfig, isCampaignActive, type PriceQuote } from '@/lib/campaign'
import type { CatalogDiscountIndex } from '@/lib/catalog-discounts-types'
import { getProducts } from '@/lib/products'
import { getSiteUrl } from '@/lib/site-url'
import {
  getProductDescription,
  getProductImage,
  getVariantLabel,
  getVariantPrice,
  getVariantStock,
  type ProductWithRelations,
  type ProductVariant,
} from '@/types'
import { productVariantQueryString } from '@/lib/product-variant-deep-link'
import { csvRow } from '@/lib/meta/csv-safe'

export const META_CATALOG_CSV_HEADERS = [
  'id',
  'title',
  'description',
  'availability',
  'condition',
  'price',
  'link',
  'image_link',
  'brand',
  'item_group_id',
  'sale_price',
  'sale_price_effective_date',
] as const

const BRAND = 'Dr. Şenol'
const CONDITION = 'new'

function metaMoneyTry(amount: number): string {
  const n = Math.round(amount * 100) / 100
  return `${n.toFixed(2)} TRY`
}

function stripHtmlLite(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function availabilityForVariant(variant: ProductVariant): 'in stock' | 'out of stock' {
  return getVariantStock(variant) > 0 ? 'in stock' : 'out of stock'
}

function saleEffectiveRange(now = Date.now()): string | '' {
  const config = getCampaignConfig()
  if (!isCampaignActive(now, config)) return ''
  return `${config.startsAt}/${config.endsAt}`
}

function catalogTitle(product: ProductWithRelations, variant: ProductVariant): string {
  const base = product.name.trim()
  const variants = (product.variants ?? []).filter((v) => v.is_active !== false)
  if (variants.length <= 1) return base
  const label = getVariantLabel(variant).trim()
  if (!label || label === base) return base
  return `${base} — ${label}`
}

function absoluteUrl(pathOrUrl: string | null | undefined): string {
  const site = getSiteUrl()
  const raw = pathOrUrl?.trim()
  if (!raw) return site
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  return `${site}${raw.startsWith('/') ? raw : `/${raw}`}`
}

function priceFields(quote: PriceQuote, now: number): { price: string; salePrice: string; effective: string } {
  const list = quote.original !== null && quote.original > quote.current ? quote.original : quote.current
  const hasSale = quote.original !== null && quote.original > quote.current
  return {
    price: metaMoneyTry(list),
    salePrice: hasSale ? metaMoneyTry(quote.current) : '',
    effective: hasSale ? saleEffectiveRange(now) : '',
  }
}

export interface MetaCatalogRow {
  id: string
  item_group_id: string
  link: string
  csv: string
}

export function buildMetaCatalogRowsForProduct(
  product: ProductWithRelations,
  now = Date.now(),
  catalogIndex: CatalogDiscountIndex | null = null,
): MetaCatalogRow[] {
  const variants = (product.variants ?? []).filter((v) => v.is_active !== false)
  if (variants.length === 0) return []

  const description = stripHtmlLite(getProductDescription(product)).slice(0, 5000)
  const site = getSiteUrl()
  const image = absoluteUrl(getProductImage(product))

  return variants.map((variant) => {
    const quote = getVariantPrice(variant, now, product.slug, {
      productId: product.id,
      categoryId: product.category_id,
      catalogIndex,
    })
    const { price, salePrice, effective } = priceFields(quote, now)
    const link = `${site}/urun/${encodeURIComponent(product.slug)}?${productVariantQueryString(variant.id)}`

    return {
      id: variant.id,
      item_group_id: product.id,
      link,
      csv: csvRow([
        variant.id,
        catalogTitle(product, variant),
        description,
        availabilityForVariant(variant),
        CONDITION,
        price,
        link,
        image,
        BRAND,
        product.id,
        salePrice,
        effective,
      ]),
    }
  })
}

export async function buildMetaCatalogCsv(now = Date.now()): Promise<{ csv: string; variantCount: number }> {
  const { getCatalogDiscountIndexForPricing } = await import('@/lib/catalog-discounts-server')
  const catalogIndex = await getCatalogDiscountIndexForPricing()
  const { products } = await getProducts({ limit: 500, offset: 0, inStockOnly: false })
  const active = products.filter((p) => p.is_active !== false)
  const lines: string[] = [META_CATALOG_CSV_HEADERS.join(',')]
  let variantCount = 0

  for (const product of active) {
    const rows = buildMetaCatalogRowsForProduct(product, now, catalogIndex)
    for (const row of rows) {
      lines.push(row.csv)
      variantCount++
    }
  }

  const body = lines.join('\n')
  const csv = body.startsWith('\uFEFF') ? body : `\uFEFF${body}`
  return { csv, variantCount }
}

/** Kampanya bitiş/başlangıcına göre önbellek süresi (saniye). */
export function metaCatalogRevalidateSeconds(now = Date.now()): number {
  const config = getCampaignConfig()
  const start = Date.parse(config.startsAt)
  const end = Date.parse(config.endsAt)
  const candidates = [3600]
  if (Number.isFinite(start) && start > now) {
    candidates.push(Math.max(60, Math.ceil((start - now) / 1000)))
  }
  if (Number.isFinite(end) && end > now) {
    candidates.push(Math.max(60, Math.ceil((end - now) / 1000)))
  }
  return Math.min(...candidates)
}