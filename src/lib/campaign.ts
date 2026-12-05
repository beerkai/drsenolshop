// ═══════════════════════════════════════════════════════════════
// Yılbaşı kampanyası — tek kaynak
// ─ Yüzde, başlangıç ve bitiş env ile değişir; varsayılan bitiş
//   31 Aralık 2026 23:59:59 Europe/Istanbul (Türkiye UTC+3, DST yok).
// ─ Süre dolunca isCampaignActive false döner; fiyatlar kendiliğinden
//   liste/indirimli satış fiyatına döner. Sayaç bu tarihe akar, sıfırlanmaz.
// ─ NEXT_PUBLIC_* çünkü vitrin (client) ve sipariş (server) aynı pencereyi okur.
// ═══════════════════════════════════════════════════════════════

export interface CampaignConfig {
  id: string
  /** Vitrinde görünen ad. Varsayılan: Yılbaşı indirimi */
  label: string
  /** 0–90. 0 kampanyayı kapatır. */
  percent: number
  /** ISO 8601, ofsetli. */
  startsAt: string
  endsAt: string
  /** Stok bu sayının altındaysa (ve ürün eşiği yoksa) "Son N adet". */
  lowStockThreshold: number
}

export interface PriceQuote {
  current: number
  original: number | null
  discount: number
  campaignLabel: string | null
}

const DEFAULTS: CampaignConfig = {
  id: 'yilbasi-2026',
  label: 'Yılbaşı indirimi',
  percent: 15,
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

export function isCampaignActive(now = Date.now(), config = getCampaignConfig()): boolean {
  if (config.percent <= 0) return false
  const start = Date.parse(config.startsAt)
  const end = Date.parse(config.endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false
  return now >= start && now <= end
}

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100
}

/**
 * Kampanya, o anki satış fiyatının üstüne biner (varsa discount_price).
 * Çizili fiyat, kampanyasız ödenecek tutardır — uydurma yüksek liste değil.
 */
export function withCampaign(
  quote: Omit<PriceQuote, 'campaignLabel'> & { campaignLabel?: string | null },
  now = Date.now(),
): PriceQuote {
  const config = getCampaignConfig()
  const base = roundMoney(quote.current)
  if (!isCampaignActive(now, config) || base <= 0) {
    return {
      current: base,
      original: quote.original,
      discount: quote.discount,
      campaignLabel: null,
    }
  }

  const current = roundMoney((base * (100 - config.percent)) / 100)
  if (!(current > 0) || current >= base) {
    return {
      current: base,
      original: quote.original,
      discount: quote.discount,
      campaignLabel: null,
    }
  }

  return {
    current,
    original: base,
    discount: config.percent,
    campaignLabel: config.label,
  }
}

/** Ham tutara kampanyayı uygular. Sipariş satırındaki birim fiyat buradan gelir. */
export function campaignUnitPrice(amount: number, now = Date.now()): PriceQuote {
  return withCampaign(
    { current: roundMoney(amount), original: null, discount: 0 },
    now,
  )
}

export function resolveLowStockThreshold(productThreshold: number | null | undefined): number {
  if (productThreshold !== null && productThreshold !== undefined && productThreshold > 0) {
    return productThreshold
  }
  return getCampaignConfig().lowStockThreshold
}

/** Gerçek stok. 0 → Tükendi, eşik ve altı → Son N adet, aksi halde metin yok. */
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
