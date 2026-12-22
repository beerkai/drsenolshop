// ═══════════════════════════════════════════════════════════════
// Meta olay verisi — tarayıcı ve sunucu için tek biçim
// ─ Para birimi TRY, value sayısal TL (kuruş değil, 2 ondalık)
// ─ İçerik kimliği: katalog varyant kimliği (product_variants.id);
//   varyantsız üründe ürün kimliği. Bir Meta kataloğu kurulursa
//   retailer_id aynı kimlik olmalı.
// ─ Müşteri verisi (ad, e-posta, telefon, adres) bu modüle hiç girmez.
// ═══════════════════════════════════════════════════════════════

export const META_CURRENCY = 'TRY'

export type MetaBrowserEventName = 'PageView' | 'ViewContent' | 'AddToCart'
export type MetaServerEventName = 'InitiateCheckout' | 'Purchase'
export type MetaEventName = MetaBrowserEventName | MetaServerEventName

export interface MetaContentLine {
  productId: string
  variantId: string | null
  quantity: number
  /** KDV dahil, indirimli birim fiyat (TL) */
  unitPrice: number
}

export interface MetaContent {
  id: string
  quantity: number
  item_price: number
}

export interface MetaCustomData {
  currency: typeof META_CURRENCY
  value: number
  content_type: 'product'
  content_ids: string[]
  contents: MetaContent[]
  num_items?: number
}

const EVENT_ID_RE = /^[a-z]{2,12}[-_][a-zA-Z0-9-]{8,64}$/

export function isValidMetaEventId(value: unknown): value is string {
  return typeof value === 'string' && EVENT_ID_RE.test(value)
}

/** TL tutarı 2 ondalığa yuvarlar; NaN/negatif → 0. */
export function toMetaMoney(amount: unknown): number {
  const n = typeof amount === 'string' ? Number(amount) : typeof amount === 'number' ? amount : NaN
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.round(n * 100) / 100
}

export function metaContentId(line: Pick<MetaContentLine, 'productId' | 'variantId'>): string {
  return line.variantId || line.productId
}

export function buildMetaCustomData(
  lines: MetaContentLine[],
  opts: { value?: number; includeNumItems?: boolean } = {},
): MetaCustomData | null {
  const contents: MetaContent[] = []
  for (const line of lines) {
    const id = metaContentId(line)
    const quantity = Math.floor(Number(line.quantity))
    if (!id || !Number.isFinite(quantity) || quantity <= 0) continue
    contents.push({ id, quantity, item_price: toMetaMoney(line.unitPrice) })
  }
  if (contents.length === 0) return null

  const linesTotal = toMetaMoney(contents.reduce((sum, c) => sum + c.item_price * c.quantity, 0))
  const value = opts.value !== undefined ? toMetaMoney(opts.value) : linesTotal
  const data: MetaCustomData = {
    currency: META_CURRENCY,
    value,
    content_type: 'product',
    content_ids: [...new Set(contents.map((c) => c.id))],
    contents,
  }
  if (opts.includeNumItems) data.num_items = contents.reduce((sum, c) => sum + c.quantity, 0)
  return data
}

function randomToken(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

/** Tarayıcı/sunucu tekil olay kimliği (PageView, ViewContent, AddToCart, InitiateCheckout). */
export function newMetaEventId(prefix: 'pv' | 'vc' | 'atc' | 'ic'): string {
  return `${prefix}-${randomToken()}`
}

/** Sepet imzası — aynı sepetle yenilemede InitiateCheckout tekrarını ayırt eder. */
export function cartSignature(lines: Pick<MetaContentLine, 'productId' | 'variantId' | 'quantity'>[]): string {
  return lines
    .map((l) => `${metaContentId(l)}x${Math.floor(Number(l.quantity)) || 0}`)
    .sort()
    .join('|')
}
