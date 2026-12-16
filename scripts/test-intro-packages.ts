/** npx tsx scripts/test-intro-packages.ts — tanışma paketleri fiyat, kargo, stok */
import { priceFromListAndDiscount } from '../src/lib/campaign'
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
import type { ShippingConfig } from '../src/lib/site-settings'
import type { ProductWithRelations } from '../src/types'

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

const klasikQuote = priceFromListAndDiscount(2700, null, NOW, klasik.slug)
assert(klasikQuote.current === 2700 && klasikQuote.campaignLabel === null, 'klasik kampanyasız 2700')
const dagQuote = priceFromListAndDiscount(4400, null, NOW, dag.slug)
assert(dagQuote.current === 4400 && dagQuote.campaignLabel === null, 'dağ kampanyasız 4400')

const shelf = priceFromListAndDiscount(2700, 1890, NOW, klasik.slug)
assert(shelf.current === 1890 && shelf.campaignLabel === null, 'test indirimi 1890, kayıt yok')
assert(shelf.original === 2700, 'indirimde liste 2700 kalır')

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
