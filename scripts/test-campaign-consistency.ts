/**
 * npx tsx scripts/test-campaign-consistency.ts
 * Şerit metni ↔ ürün/sepet indirim oranı tutarlılığı, kampanya bitişi,
 * sepete ekleme adedi/AddToCart biçimi.
 */
import { getCampaignConfig, priceFromListAndDiscount } from '../src/lib/campaign'
import { campaignOfferCopy, formatCampaignBarMessages } from '../src/lib/campaign-bar-copy'
import { cartSavingsPercent, summarizeCartAmounts } from '../src/lib/cart-summary'
import { getVariantPrice, type ProductVariant } from '../src/types'
import { buildMetaAddToCartEvents, cartAddedQuantity, type CartItem } from '../src/lib/cart-context'

let passed = 0
function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
  passed++
}

const config = getCampaignConfig()
const DURING = Date.parse('2026-12-21T12:00:00+03:00')
const AFTER = Date.parse(config.endsAt) + 1000
const BEFORE = Date.parse(config.startsAt) - 1000

// ─── Kış Işığı: liste 11.300, raf 6.780 (%40) ─────────────────────
const kis = { id: 'v-kis', product_id: 'p-kis', price: 11300, discount_price: 6780 } as ProductVariant
const q = getVariantPrice(kis, DURING, 'kis-isigi-yilbasi')
assert(q.current === 6780 && q.original === 11300, `ürün sayfası fiyatı 6.780 (${q.current})`)
assert(q.discount === 40, `ürün sayfası oranı %40 (${q.discount})`)

// Sepet özeti: kampanya taban oranı (%30) değil gerçek oran (%40)
const savings = 11300 - 6780
const pct = cartSavingsPercent(11300, savings, config.percent)
assert(pct === 40, `sepet etiketi %40 (${pct})`)
const summary = summarizeCartAmounts(
  { subtotal: 6780, taxAmount: 0, shippingCost: 0, total: 6780 } as never,
  { label: config.label, percent: pct, savings },
)
assert(summary.discountLabel === `${config.label} (%40)` && summary.estimatedTotal === 6780, `sepet etiketi: ${summary.discountLabel}`)

// ─── Şerit metni: "en az %X" — ürün oranlarıyla çelişmez ─────────
const tr = formatCampaignBarMessages('tr', DURING)
const en = formatCampaignBarMessages('en', DURING)
assert(tr.campaignActive && tr.mobile === `Yılbaşı en az %${config.percent}`, `mobil şerit: ${tr.mobile}`)
assert(tr.desktop.startsWith(`Yılbaşına özel tüm ürünlerde en az %${config.percent}`), `masaüstü şerit: ${tr.desktop}`)
assert(en.desktop.startsWith(`New Year: at least ${config.percent}% off`), `EN şerit: ${en.desktop}`)
assert(campaignOfferCopy(config.percent, 'tr').mobile === tr.mobile, 'sayaç ve statik şerit aynı kaynak')

// Her ürün için kampanya süresince indirim ≥ şeritteki oran
let seed = 42
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
for (let i = 0; i < 2000; i++) {
  const list = Math.round(100 + rand() * 20000)
  const shelf = rand() < 0.5 ? null : Math.round(list * (0.3 + rand() * 0.75))
  const quote = priceFromListAndDiscount(list, shelf, DURING, i % 7 === 0 ? 'signature-collection-7-in-1' : 'x')
  const actual = ((list - quote.current) / list) * 100
  assert(actual >= config.percent - 0.5, `liste ${list} raf ${shelf}: %${actual.toFixed(2)} ≥ %${config.percent}`)
}

// ─── Kampanya bitince mesaj ve etiket kalkar ──────────────────────
for (const [label, when] of [['bitişten sonra', AFTER], ['başlangıçtan önce', BEFORE]] as const) {
  const m = formatCampaignBarMessages('tr', when)
  assert(!m.campaignActive, `${label}: kampanya pasif`)
  assert(!/%|Yılbaşı/.test(m.mobile + m.desktop), `${label}: şeritte yüzde/yılbaşı yok (${m.mobile} | ${m.desktop})`)
  const after = getVariantPrice(kis, when, 'kis-isigi-yilbasi')
  assert(after.campaignLabel === null, `${label}: kampanya etiketi yok`)
  assert(after.current === 6780 && after.discount === 40, `${label}: raf indirimi kendi oranıyla kalır`)
  const plain = priceFromListAndDiscount(2000, null, when, 'x')
  assert(plain.current === 2000 && plain.discount === 0, `${label}: kampanya indirimi uygulanmaz`)
}

// ─── Sepete ekleme adedi (AddToCart yalnız eklenen adet) ──────────
const base = { productId: 'p1', variantId: 'v1', name: 'X', slug: 'x', image: null, price: 100, variantLabel: null }
const empty: CartItem[] = []
assert(cartAddedQuantity(empty, { type: 'ADD', item: { ...base, maxQuantity: 5 }, quantity: 2 }) === 2, 'boş sepete 2')
const have: CartItem[] = [{ ...base, id: 'p1:v1', quantity: 4, maxQuantity: 5 }]
assert(cartAddedQuantity(have, { type: 'ADD', item: { ...base, maxQuantity: 5 }, quantity: 3 }) === 1, 'üst sınırda yalnız eklenen 1')
const full: CartItem[] = [{ ...base, id: 'p1:v1', quantity: 5, maxQuantity: 5 }]
assert(cartAddedQuantity(full, { type: 'ADD', item: { ...base, maxQuantity: 5 }, quantity: 1 }) === 0, 'dolu kalem: 0 (olay yok)')

// AddToCart: sunucu fiyatı, varyantsız kalemde sunucunun çözdüğü varyant
const events = buildMetaAddToCartEvents(
  [
    { lineId: 'p1:v1', productId: 'p1', variantId: 'v1', quantity: 2, eventId: 'atc-11111111' },
    { lineId: 'p2:base', productId: 'p2', variantId: null, quantity: 1, eventId: 'atc-22222222' },
    { lineId: 'p3:v3', productId: 'p3', variantId: 'v3', quantity: 1, eventId: 'atc-33333333' },
  ],
  [
    { productId: 'p1', variantId: 'v1' },
    { productId: 'p2', variantId: null },
  ],
  [
    { productId: 'p1', variantId: 'v1', unitPrice: 6780 },
    { productId: 'p2', variantId: 'v2-default', unitPrice: 1470 },
  ],
)
assert(events.length === 2, 'sunucuda olmayan kalem için olay yok')
assert(events[0]!.data.value === 13560 && events[0]!.data.contents[0]!.quantity === 2, 'eklenen adet × indirimli fiyat')
assert(events[1]!.data.content_ids[0] === 'v2-default', 'varsayılan varyant kimliği')
assert(
  buildMetaAddToCartEvents([{ lineId: 'p1:v1', productId: 'p1', variantId: 'v1', quantity: 1, eventId: 'atc-1' }], [{ productId: 'p1', variantId: 'v1' }], []).length === 0,
  'satır sayısı uyuşmazsa olay yok',
)

console.log(`OK test-campaign-consistency (${passed} assert)`)
