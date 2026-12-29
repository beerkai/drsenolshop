// ═══════════════════════════════════════════════════════════════
// Yılbaşı kampanyası — tek kaynak (vitrin + sipariş + PayTR)
// Aktifken: effective = min(discount_price ?? price, round2(price × (1−%)))
// Kampanya asla ikinci indirim katmanı değildir; DB'deki 0,85 ile üst üste binmez.
// 15.12.2026: Berkay'ın isteğiyle %30 ve TÜM ürünler (Signature Collection seti dahil).
// 16.12.2026: Tanışma paketleri de aynı yüzdeye girer; kampanya bitince liste fiyatına döner.
// Kargo hakkı indirimsiz liste tutarındadır (standard-shipping). İkinci indirim binmez.
// Paket / exclude slug da kampanyaya dahil; sette kendi discount_price daha düşükse o kalır.
// ═══════════════════════════════════════════════════════════════

import {
  resolveBestCatalogOffer,
  type CatalogPricingOpts,
} from '@/lib/catalog-discounts'
import {
  getCampaignExcludeSlugs,
  isBundleProductSlug,
  isCampaignExcludedSlug,
} from '@/lib/seasonal-config'

export interface CampaignConfig {
  id: string
  label: string
  percent: number
  startsAt: string
  endsAt: string
  lowStockThreshold: number
}

export interface PriceQuote {
  current: number
  original: number | null
  discount: number
  campaignLabel: string | null
  /** Katalog indirimi kaynağı (admin) */
  catalogDiscountId?: string | null
  isSetBundle?: boolean
  separatePurchaseTotal?: number | null
}

const DEFAULTS: CampaignConfig = {
  id: 'yilbasi-2026',
  label: 'Yılbaşı indirimi',
  percent: 30,
  startsAt: '2026-12-05T00:00:00+03:00',
  endsAt: '2026-12-31T23:59:59+03:00',
  lowStockThreshold: 10,
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function readPercent(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback
  const n = Number(raw)
  if (!Number.isFinite(n)) return fallback
  return Math.min(90, Math.max(0, Math.round(n)))
}

function readPositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return fallback
  return Math.round(n)
}

function readInstant(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? raw : fallback
}

export function getCampaignConfig(): CampaignConfig {
  return {
    id: readEnv('NEXT_PUBLIC_CAMPAIGN_ID') ?? DEFAULTS.id,
    label: readEnv('NEXT_PUBLIC_CAMPAIGN_LABEL') ?? DEFAULTS.label,
    percent: readPercent(readEnv('NEXT_PUBLIC_CAMPAIGN_PERCENT'), DEFAULTS.percent),
    startsAt: readInstant(readEnv('NEXT_PUBLIC_CAMPAIGN_START'), DEFAULTS.startsAt),
    endsAt: readInstant(readEnv('NEXT_PUBLIC_CAMPAIGN_END'), DEFAULTS.endsAt),
    lowStockThreshold: readPositiveInt(
      readEnv('NEXT_PUBLIC_LOW_STOCK_THRESHOLD'),
      DEFAULTS.lowStockThreshold,
    ),
  }
}

export function isCampaignWindow(now = Date.now(), config = getCampaignConfig()): boolean {
  const start = Date.parse(config.startsAt)
  const end = Date.parse(config.endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false
  return now >= start && now <= end
}

export function isCampaignActive(now = Date.now(), config = getCampaignConfig()): boolean {
  if (config.percent <= 0) return false
  return isCampaignWindow(now, config)
}

/** Giydirme + seçki. NEXT_PUBLIC_SEASONAL_THEME=0 ile penceredeyken de kapanır. */
export function isSeasonalThemeActive(now = Date.now(), config = getCampaignConfig()): boolean {
  const flag = readEnv('NEXT_PUBLIC_SEASONAL_THEME')?.toLowerCase()
  if (flag === '0' || flag === 'false' || flag === 'off') return false
  return isCampaignWindow(now, config)
}

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100
}

function shelfUnitPrice(listPrice: number, discountPrice: number | null | undefined): number {
  const price = roundMoney(listPrice)
  if (price <= 0) return 0
  if (discountPrice === null || discountPrice === undefined) return price
  const dp = roundMoney(discountPrice)
  if (!Number.isFinite(dp) || dp <= 0 || dp >= price) return price
  return dp
}

function quoteFromShelfAndCaps(
  price: number,
  shelf: number,
  now: number,
  productSlug: string | null | undefined,
  catalogOffer: ReturnType<typeof resolveBestCatalogOffer>,
  envConfig: CampaignConfig,
  /** catalog_discounts tablosu yüklü ve en az bir kayıt var → env kampanyası kapalı */
  dbCatalogManaged: boolean,
): PriceQuote {
  const isSet = isBundleProductSlug(productSlug)
  const hasShelfDiscount = shelf < price
  const excluded =
    !catalogOffer &&
    !isCampaignActive(now, envConfig) &&
    (isSet || isCampaignExcludedSlug(productSlug))

  if (excluded) {
    return {
      current: shelf,
      original: hasShelfDiscount ? price : null,
      discount: hasShelfDiscount ? Math.round(((price - shelf) / price) * 100) : 0,
      campaignLabel: null,
      catalogDiscountId: null,
      isSetBundle: isSet && hasShelfDiscount,
      separatePurchaseTotal: isSet && hasShelfDiscount ? price : null,
    }
  }

  let capPrice: number | null = null
  let campaignLabel: string | null = null
  let catalogDiscountId: string | null = null

  if (catalogOffer) {
    capPrice = catalogOffer.capPrice
    campaignLabel = catalogOffer.label
    catalogDiscountId = catalogOffer.discountId
  } else if (!dbCatalogManaged && isCampaignActive(now, envConfig)) {
    capPrice = roundMoney((price * (100 - envConfig.percent)) / 100)
    campaignLabel = envConfig.label
  }

  if (capPrice === null) {
    return {
      current: shelf,
      original: hasShelfDiscount ? price : null,
      discount: hasShelfDiscount ? Math.round(((price - shelf) / price) * 100) : 0,
      campaignLabel: null,
      catalogDiscountId: null,
    }
  }

  const effective = roundMoney(Math.min(shelf, capPrice))

  if (!(effective > 0) || effective >= price) {
    return {
      current: shelf,
      original: hasShelfDiscount ? price : null,
      discount: hasShelfDiscount ? Math.round(((price - shelf) / price) * 100) : 0,
      campaignLabel: null,
      catalogDiscountId: null,
    }
  }

  const appliedCatalog = catalogOffer && effective <= capPrice + 0.001

  return {
    current: effective,
    original: price,
    discount: Math.round(((price - effective) / price) * 100),
    campaignLabel: appliedCatalog || !catalogOffer ? campaignLabel : null,
    catalogDiscountId: appliedCatalog ? catalogDiscountId : null,
  }
}

export function priceFromListAndDiscount(
  listPrice: number,
  discountPrice: number | null | undefined,
  now = Date.now(),
  productSlug?: string | null,
  pricing?: CatalogPricingOpts | null,
): PriceQuote {
  const envConfig = getCampaignConfig()
  const price = roundMoney(listPrice)
  if (price <= 0) {
    return { current: 0, original: null, discount: 0, campaignLabel: null, catalogDiscountId: null }
  }

  const shelf = shelfUnitPrice(price, discountPrice)
  const dbCatalogManaged = Boolean(
    pricing?.catalogIndex?.loadedFromDb && pricing.catalogIndex.discounts.length > 0,
  )
  const catalogOffer = dbCatalogManaged
    ? resolveBestCatalogOffer(
        price,
        now,
        pricing?.productId,
        pricing?.categoryId,
        pricing?.catalogIndex ?? null,
      )
    : null

  return quoteFromShelfAndCaps(price, shelf, now, productSlug, catalogOffer, envConfig, dbCatalogManaged)
}

export function withCampaign(
  quote: Omit<PriceQuote, 'campaignLabel'> & { campaignLabel?: string | null },
  now = Date.now(),
  productSlug?: string | null,
): PriceQuote {
  const price =
    quote.original !== null && quote.original > quote.current ? quote.original : quote.current
  const discountPrice =
    quote.original !== null && quote.original > quote.current ? quote.current : null
  return priceFromListAndDiscount(price, discountPrice, now, productSlug)
}

export function campaignUnitPrice(
  amount: number,
  now = Date.now(),
  productSlug?: string | null,
  pricing?: CatalogPricingOpts | null,
): PriceQuote {
  return priceFromListAndDiscount(roundMoney(amount), null, now, productSlug, pricing ?? null)
}

export function resolveLowStockThreshold(productThreshold: number | null | undefined): number {
  if (productThreshold !== null && productThreshold !== undefined && productThreshold > 0) {
    return productThreshold
  }
  return getCampaignConfig().lowStockThreshold
}

export function stockScarcityLabel(
  stock: number,
  productThreshold?: number | null,
): string | null {
  const qty = Math.max(0, Math.floor(stock))
  if (qty <= 0) return 'Tükendi'
  const threshold = resolveLowStockThreshold(productThreshold)
  if (qty <= threshold) return `Son ${qty} adet`
  return null
}

export function getCampaignExcludeSlugsForTests(): string[] {
  return getCampaignExcludeSlugs()
}