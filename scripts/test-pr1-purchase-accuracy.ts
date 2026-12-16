/** npx tsx scripts/test-pr1-purchase-accuracy.ts — PR1: kargo, paket, arama */
import { calculateShipping } from '../src/lib/site-settings'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '../src/lib/shipping-policy'
import {
  previewSubtotalForShipping,
  productDetailDeliveryLineForSubtotal,
} from '../src/lib/product-shipping-preview'
import { bundleSavingsCopy, computeBundleSeparatePurchaseTotal } from '../src/lib/bundle-savings'
import {
  filterAndRankProductsBySearch,
  normalizeTurkishSearchText,
  rankProductSearchMatch,
} from '../src/lib/turkish-search'
import { priceFromListAndDiscount } from '../src/lib/campaign'
import { getVariantPrice, type ProductVariant, type ProductWithRelations } from '../src/types'

const NOW = Date.parse('2026-12-15T12:00:00+03:00')
const shippingCfg = { flat_fee: SHIPPING_FLAT_FEE, free_threshold: SHIPPING_FREE_THRESHOLD, courier_name: '' }

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

// ── Kargo eşiği (kuruş) ───────────────────────────────────────
assert(calculateShipping(1999.99, shippingCfg) === 250, '1999.99 → ücretli')
assert(calculateShipping(2000, shippingCfg) === 0, '2000 → ücretsiz')
assert(calculateShipping(2000.01, shippingCfg) === 0, '2000.01 → ücretsiz')

const line2730 = productDetailDeliveryLineForSubtotal(2730, shippingCfg)
assert(line2730.includes('Ücretsiz'), '850g×1 2730 önizleme ücretsiz')
assert(line2730.includes('2–4 iş günü'), 'teslimat penceresi')

const line560 = productDetailDeliveryLineForSubtotal(560, shippingCfg)
assert(line560.includes('250'), '560 → Kargo 250 TL')

const cartSub = previewSubtotalForShipping(
  [{ id: 'a:base', productId: 'a', variantId: null, price: 1000, quantity: 2 }],
  'b',
  'v1',
  800,
  1,
)
assert(cartSub === 2800, 'sepet 2000 + önizleme 800, aynı satır çift sayılmaz')

const replaceLine = previewSubtotalForShipping(
  [{ id: 'p:v1', productId: 'p', variantId: 'v1', price: 500, quantity: 1 }],
  'p',
  'v1',
  1400,
  1,
)
assert(replaceLine === 1400, 'sepetteki aynı satır önizlemeyle değişir')

// Kampanya fiyat örnekleri (brief)
const kestane355 = priceFromListAndDiscount(2000, null, NOW, 'kestane-bali')
assert(kestane355.current === 1400, 'kestane 355 kampanyalı ~1400')
const kestane850 = priceFromListAndDiscount(3900, null, NOW, 'kestane-bali')
assert(kestane850.current === 2730, 'kestane 850 kampanyalı 2730')
const cam355 = priceFromListAndDiscount(800, null, NOW, 'cam-bali')
assert(cam355.current === 560, 'çam 355 kampanyalı 560')

// ── Paket tasarruf ────────────────────────────────────────────
const mockComponents: ProductWithRelations[] = [
  mkComponent('ginger-flora', 2200, 1800),
  mkComponent('highland-propolis', 2300, 1900),
  mkComponent('superblend-3', 2600, 2100),
  mkComponent('superblend-5', 3200, 2600),
  mkComponent('vitalis-chestnut', 3600, 3000),
  mkComponent('wild-saffron-blend', 3300, 2700),
]
const separateSum = computeBundleSeparatePurchaseTotal(mockComponents, NOW)
assert(separateSum !== null && separateSum > 0, 'bileşen toplamı hesaplanır')

const bundlePrice = 12880 // 7'li paket örnek satış fiyatı (kampanyada aynı kalır)
const withCampaignSeparate = computeBundleSeparatePurchaseTotal(mockComponents, NOW)!
const zeroSavings = bundleSavingsCopy(bundlePrice, withCampaignSeparate, 'signature-collection-6-in-1')
assert(bundleSavingsCopy(4690, null, 'botanik-uclu').bundleTagline === '3 kavanoz bir arada', 'dinamik etiket')
// Kampanyalı bileşen toplamı list fiyatından düşük; paket fiyatıyla karşılaştır
if (withCampaignSeparate <= bundlePrice + 0.01) {
  assert(!zeroSavings.savingsLine, 'fark yoksa Ayrı ayrı cümlesi gizli')
  assert(zeroSavings.bundleTagline === '6 kavanoz bir arada', '6lı etiket kalır')
} else {
  assert(!!zeroSavings.savingsLine, 'pozitif farkta tasarruf satırı')
}

const negative = bundleSavingsCopy(12000, 10000)
assert(!negative.savingsLine, 'negatif fark → tasarruf cümlesi yok')

// ── Arama ─────────────────────────────────────────────────────
assert(normalizeTurkishSearchText('ARI EKMEĞİ') === 'ari ekmegi', 'ASCII benzeri normalizasyon')
const ariProduct = mkNamed('ari-ekmegi', 'Arı Ekmeği')
const camProduct = mkNamed('cam-bali', 'Çam Balı')
const cicekProduct = mkNamed('cicek-bali', 'Süzme Çiçek Balı')
const matchaProduct = mkNamed('matcha-blend', 'Matcha Blend')

for (const q of ['ari ekmegi', 'ARI EKMEĞİ', 'arı ekmeği']) {
  assert(rankProductSearchMatch(ariProduct, q) === 0, `${q} → Arı Ekmeği tam eşleşme`)
}

const rankedAri = filterAndRankProductsBySearch(
  [cicekProduct, camProduct, ariProduct, matchaProduct],
  'ari ekmegi',
)
assert(rankedAri[0]?.slug === 'ari-ekmegi', 'ari ekmegi ilk sonuç Arı Ekmeği')

const rankedCam = filterAndRankProductsBySearch([ariProduct, camProduct, cicekProduct], 'cam bali')
assert(rankedCam[0]?.slug === 'cam-bali', 'cam bali → Çam Balı')

const rankedCicek = filterAndRankProductsBySearch([camProduct, cicekProduct], 'cicek bali')
assert(rankedCicek[0]?.slug === 'cicek-bali', 'cicek bali → Süzme Çiçek Balı')

const rankedMatcha = filterAndRankProductsBySearch([matchaProduct, ariProduct], 'matcha')
assert(rankedMatcha[0]?.slug === 'matcha-blend', 'matcha → Matcha Blend')

console.log('OK: PR1 purchase-accuracy assertions passed')

function mkComponent(slug: string, list: number, shelf: number): ProductWithRelations {
  const variant = {
    id: `${slug}-v`,
    product_id: slug,
    price: list,
    discount_price: shelf,
    is_active: true,
    is_default: true,
  } as ProductVariant
  return {
    id: slug,
    slug,
    name: slug,
    variants: [variant],
  } as ProductWithRelations
}

function mkNamed(slug: string, name: string): ProductWithRelations {
  return { id: slug, slug, name, variants: [] } as unknown as ProductWithRelations
}