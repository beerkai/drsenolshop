/** npx tsx scripts/test-intro-packages.ts — tanışma paketleri fiyat, kargo, stok */
import { getCampaignConfig, priceFromListAndDiscount } from '../src/lib/campaign'
import { calculateTotals, type CheckoutLine } from '../src/lib/cart-totals'
import { getBundleComponentRefs } from '../src/lib/bundle-composition'
import {
  INTRO_FREE_SHIPPING_LABEL,
  INTRO_PACKAGES,
  getIntroPackage,
  introPackageGalleryUrls,
  introPackageListPrice,
  isIntroPackageSlug,
  packageImageSrcSet,
} from '../src/lib/intro-packages'
import {
  componentUnitsDemanded,
  firstComponentStockConflict,
  introPackageStockMoves,
  sellableIntroPackageQuantity,
} from '../src/lib/intro-package-stock'
import { introPackageInStockFromComponents, presentIntroProduct } from '../src/lib/intro-package-catalog'
import { isBundleProductSlug } from '../src/lib/seasonal-config'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '../src/lib/shipping-policy'
import { standardShippingCost } from '../src/lib/standard-shipping'
import { productLd } from '../src/lib/jsonld'
import type { ShippingConfig } from '../src/lib/site-settings'
import { getVariantPrice, type ProductVariant, type ProductWithRelations } from '../src/types'

const NOW = Date.parse('2026-12-16T12:00:00+03:00')
const shipping: ShippingConfig = {
  flat_fee: SHIPPING_FLAT_FEE,
  free_threshold: SHIPPING_FREE_THRESHOLD,
  courier_name: '',
}

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const klasik = getIntroPackage('klasik-tanisma-paketi')!
const dag = getIntroPackage('dag-ve-orman-tanisma-paketi')!

assert(klasik.name === 'Klasik Tanışma Paketi', 'klasik adı')
assert(dag.name === 'Dağ ve Orman Tanışma Paketi', 'dağ adı')
assert(klasik.listPrice === 2700 && dag.listPrice === 4400, 'liste fiyatları')
assert(
  klasik.components.reduce((sum, c) => sum + c.listPrice * c.quantity, 0) === 2700,
  'klasik bileşen listeleri toplamı',
)
assert(
  dag.components.reduce((sum, c) => sum + c.listPrice * c.quantity, 0) === 4400,
  'dağ bileşen listeleri toplamı',
)
assert(klasik.components.every((c) => c.grams === 355 && c.quantity === 1), 'klasik 355 g')
assert(dag.components.every((c) => c.grams === 355 && c.quantity === 1), 'dağ 355 g')
assert(!klasik.components.some((c) => c.grams !== 355), '850 g yok')

const campaign = getCampaignConfig()
const duringStart = Date.parse(campaign.startsAt)
const duringEnd = Date.parse(campaign.endsAt)
const AFTER = duringEnd + 1000

function expectCampaignPrice(
  quote: { current: number; original: number | null; discount: number; campaignLabel: string | null },
  current: number,
  list: number,
  label: string,
) {
  assert(quote.current === current, `${label} kampanya fiyatı ${current}`)
  assert(quote.original === list, `${label} çizili liste ${list}`)
  assert(quote.discount === 30, `${label} -%30`)
  assert(quote.campaignLabel === campaign.label, `${label} kampanya rozeti`)
}

const klasikQuote = priceFromListAndDiscount(2700, null, NOW, klasik.slug)
expectCampaignPrice(klasikQuote, 1890, 2700, 'klasik')
const dagQuote = priceFromListAndDiscount(4400, null, NOW, dag.slug)
expectCampaignPrice(dagQuote, 3080, 4400, 'dağ')

const klasikVariant = getVariantPrice(
  { id: 'v-klasik', product_id: klasik.id, price: 2700, discount_price: null, is_active: true } as ProductVariant,
  NOW,
  klasik.slug,
)
const dagVariant = getVariantPrice(
  { id: 'v-dag', product_id: dag.id, price: 4400, discount_price: null, is_active: true } as ProductVariant,
  NOW,
  dag.slug,
)
expectCampaignPrice(klasikVariant, 1890, 2700, 'klasik kart')
expectCampaignPrice(dagVariant, 3080, 4400, 'dağ kart')

const sameShelf = priceFromListAndDiscount(2700, 1890, NOW, klasik.slug)
assert(sameShelf.current === 1890, 'shelf 1890 kampanyayla çarpılmaz')
const deeper = priceFromListAndDiscount(2700, 1500, NOW, klasik.slug)
assert(deeper.current === 1500, 'daha derin shelf 1500 kalır')
const shallower = priceFromListAndDiscount(2700, 2000, NOW, klasik.slug)
assert(shallower.current === 1890 && shallower.original === 2700, 'yüzde, yüksek shelf fiyatını ezer')

const atStart = priceFromListAndDiscount(2700, null, duringStart, klasik.slug)
assert(atStart.current === 1890 && atStart.campaignLabel !== null, '5 Aralık 00:00 1890')
const beforeStart = priceFromListAndDiscount(4400, null, duringStart - 1, dag.slug)
assert(beforeStart.current === 4400 && beforeStart.campaignLabel === null, 'kampanya öncesi 4400')
const atEnd = priceFromListAndDiscount(4400, null, duringEnd, dag.slug)
assert(atEnd.current === 3080 && atEnd.campaignLabel !== null, '31 Aralık 23:59:59 hâlâ 3080')

const klasikAfter = priceFromListAndDiscount(2700, null, AFTER, klasik.slug)
assert(
  klasikAfter.current === 2700 && klasikAfter.original === null && klasikAfter.campaignLabel === null && klasikAfter.discount === 0,
  'klasik kampanya bitince 2700',
)
const dagAfter = priceFromListAndDiscount(4400, null, AFTER, dag.slug)
assert(
  dagAfter.current === 4400 && dagAfter.original === null && dagAfter.campaignLabel === null && dagAfter.discount === 0,
  'dağ kampanya bitince 4400',
)

function checkoutLine(
  slug: string,
  name: string,
  quote: { current: number; original: number | null; campaignLabel: string | null },
): CheckoutLine {
  const list = quote.original && quote.original > quote.current ? quote.original : quote.current
  return {
    productId: slug,
    variantId: null,
    name,
    slug,
    image: null,
    variantLabel: '3 × 355 g',
    unitPrice: quote.current,
    listUnitPrice: list,
    campaignLabel: quote.campaignLabel,
    taxRate: 1,
    quantity: 1,
  }
}

function orderOf(lines: CheckoutLine[]) {
  const payable = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
  const shippingCost = standardShippingCost(
    lines.map((line) => ({
      slug: line.slug,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      listUnitPrice: line.listUnitPrice,
    })),
    payable,
    shipping,
  )
  return calculateTotals(lines, { shippingCost })
}

const klasikOrder = orderOf([checkoutLine(klasik.slug, klasik.name, klasikQuote)])
assert(klasikOrder.subtotal === 1890 && klasikOrder.shippingCost === 0 && klasikOrder.total === 1890, 'klasik sepet ve sipariş 1890')
assert(klasikOrder.discountAmount === 0, 'klasik siparişte ikinci indirim yok')
const dagOrder = orderOf([checkoutLine(dag.slug, dag.name, dagQuote)])
assert(dagOrder.subtotal === 3080 && dagOrder.shippingCost === 0 && dagOrder.total === 3080, 'dağ sepet ve sipariş 3080')
const bothOrder = orderOf([
  checkoutLine(klasik.slug, klasik.name, klasikQuote),
  checkoutLine(dag.slug, dag.name, dagQuote),
])
assert(bothOrder.subtotal === 4970 && bothOrder.shippingCost === 0 && bothOrder.total === 4970, 'iki paket sipariş 4970')
const listSubtotal = 2700 + 4400
assert(listSubtotal - bothOrder.subtotal === 2130, 'sepet kampanya tasarrufu 2130')

const klasikAfterOrder = orderOf([checkoutLine(klasik.slug, klasik.name, klasikAfter)])
assert(klasikAfterOrder.total === 2700 && klasikAfterOrder.shippingCost === 0, 'bitince klasik sipariş 2700')
const dagAfterOrder = orderOf([checkoutLine(dag.slug, dag.name, dagAfter)])
assert(dagAfterOrder.total === 4400 && dagAfterOrder.shippingCost === 0, 'bitince dağ sipariş 4400')

function offerPrice(slug: string, list: number, now: number): { price: string; priceValidUntil?: string } {
  const product = {
    id: slug,
    slug,
    name: slug,
    description: 'Tanışma paketi',
    variants: [
      {
        id: `${slug}-v`,
        product_id: slug,
        price: list,
        discount_price: null,
        stock_quantity: 2,
        is_active: true,
      },
    ],
  } as ProductWithRelations
  return productLd(product, now).offers as { price: string; priceValidUntil?: string }
}

const klasikOffer = offerPrice(klasik.slug, 2700, NOW)
assert(klasikOffer.price === '1890.00' && klasikOffer.priceValidUntil === '2026-12-31', 'JSON-LD klasik 1890')
const dagOffer = offerPrice(dag.slug, 4400, NOW)
assert(dagOffer.price === '3080.00' && dagOffer.priceValidUntil === '2026-12-31', 'JSON-LD dağ 3080')
const klasikOfferAfter = offerPrice(klasik.slug, 2700, AFTER)
assert(klasikOfferAfter.price === '2700.00' && klasikOfferAfter.priceValidUntil === undefined, 'JSON-LD klasik bitince 2700')
const dagOfferAfter = offerPrice(dag.slug, 4400, AFTER)
assert(dagOfferAfter.price === '4400.00' && dagOfferAfter.priceValidUntil === undefined, 'JSON-LD dağ bitince 4400')

const signature = priceFromListAndDiscount(14100, null, NOW, 'signature-collection-6-in-1')
assert(signature.current === 9870 && signature.campaignLabel !== null, 'signature kampanyası durur')
assert(!isBundleProductSlug(klasik.slug) && isIntroPackageSlug(klasik.slug), 'signature listesinde değil')
assert(getBundleComponentRefs(klasik.slug)?.length === 3, 'bileşen modeli')

function line(slug: string, unit: number, list: number, quantity = 1) {
  return { slug, quantity, unitPrice: unit, listUnitPrice: list }
}

assert(
  standardShippingCost([line(klasik.slug, 2700, 2700)], 2700, shipping) === 0,
  'klasik tek başına kargo 0',
)
assert(
  standardShippingCost([line(dag.slug, 4400, 4400)], 4400, shipping) === 0,
  'dağ tek başına kargo 0',
)
assert(
  standardShippingCost(
    [line(klasik.slug, 2700, 2700), line('kekik-bali', 500, 500)],
    3200,
    shipping,
  ) === 0,
  'paket + başka ürün kargo 0',
)
assert(
  standardShippingCost([line(klasik.slug, 1890, 2700)], 1890, shipping) === 0,
  '1890 ödemede kargo 0',
)
assert(
  standardShippingCost([line(klasik.slug, 1890, 2700)], 1000, shipping) === 0,
  'kupon sonrası da kargo 0',
)
assert(standardShippingCost([line('kekik-bali', 500, 500)], 500, shipping) === 250, 'paket kalkınca 250')
assert(INTRO_FREE_SHIPPING_LABEL === 'Ücretsiz kargo', 'etiket')
assert(introPackageListPrice(dag.slug) === 4400, 'dağ liste kaynağı')

const full: Record<string, number> = {}
for (const component of [...klasik.components, ...dag.components]) full[component.slug] = 4
assert(sellableIntroPackageQuantity(klasik, full) === 4, 'dört paket kadar stok')
assert(sellableIntroPackageQuantity(klasik, { ...full, 'cam-bali': 0 }) === 0, 'çam bitince paket 0')
assert(
  introPackageInStockFromComponents(klasik.slug, full) === true,
  'paket satırı stoğu boş olsa da bileşen varken stokta',
)
assert(
  introPackageInStockFromComponents(klasik.slug, { ...full, 'cam-bali': 0 }) === false,
  'bileşen bitince kategori stok filtresi paketi eler',
)
assert(introPackageInStockFromComponents('kekik-bali', full) === null, 'diğer ürün kendi stok kuralında kalır')
assert(sellableIntroPackageQuantity(klasik, { ...full, 'cam-bali': 1 }) === 1, 'en düşük bileşen')

const demand = componentUnitsDemanded([
  { slug: klasik.slug, quantity: 2, grams: 1065 },
  { slug: 'cam-bali', quantity: 1, grams: 355 },
  { slug: 'cam-bali', quantity: 1, grams: 850 },
])
assert(demand['cam-bali'] === 3, 'iki paket + bir 355 g; 850 g sayılmaz')
assert(demand['kestane-ihlamur-bali'] === 2, 'paket adedi kadar kestane ıhlamur')
const blocked = firstComponentStockConflict(demand, { ...full, 'cam-bali': 2 })
assert(blocked?.slug === 'cam-bali', '355 g yetmeyince satış yok')
assert(!firstComponentStockConflict(demand, { ...full, 'cam-bali': 3 }), 'yeterli stok geçer')

const moves = introPackageStockMoves(klasik.slug, 2)
assert(moves.length === 3 && moves.every((m) => m.grams === 355 && m.quantity === 2), 'düşüm yalnız bileşenlerde bir kez')
assert(!moves.some((m) => m.slug === klasik.slug), 'paket satırı ayrıca düşülmez')

const presented = presentIntroProduct(
  { id: 'db', slug: klasik.slug, tags: null, variants: [], tax_rate: 1, is_active: true } as unknown as ProductWithRelations,
  {},
)
assert(presented.tags == null || presented.tags.length === 0, 'iç etiket müşteriye çıkmaz')
assert(presented.long_desc === klasik.description, 'açıklama aynı kalır')
const keptTag = presentIntroProduct(
  { id: 'db', slug: dag.slug, tags: ['laboratuvar'], variants: [], tax_rate: 1, is_active: true } as unknown as ProductWithRelations,
  {},
)
assert(keptTag.tags?.[0] === 'laboratuvar', 'kayıtlı etiket korunur')
assert(!(presented.tags ?? []).includes('tanisma-paketi'), 'katalog iç etiketi yayılmaz')

for (const pkg of INTRO_PACKAGES) {
  const urls = introPackageGalleryUrls(pkg)
  assert(urls.length === 3, `${pkg.slug} üç görsel`)
  assert(urls[0]?.includes('studyo'), 'ilk kare stüdyo')
  assert(urls[2]?.includes('/kutu-'), 'üçüncü kare ortak kutu')
  const set = packageImageSrcSet(urls[0])
  assert(!!set && set.includes('720w') && set.includes('1200w') && set.includes('1800w'), 'srcset')
}

console.log('OK: intro package assertions passed')
