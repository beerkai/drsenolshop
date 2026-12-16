/** npx tsx scripts/test-pr3-home-opening.ts — PR3: tek açılış, kampanya sınırı, JSON-LD */
import { getCampaignConfig, isCampaignActive, roundMoney, type CampaignConfig } from '../src/lib/campaign'
import {
  HEADER_METRICS,
  HOME_LINK_LABEL,
  ORGANIZATION_LOGO_PATH,
  SIGNATURE_RATIO,
  getHomeHeroSpec,
  heroAssetSrcs,
  homeOpeningCacheIsStale,
  homeOpeningRevalidateSeconds,
  reconcileHomeHeroId,
  resolveHomeHeroId,
  type HomeHeroId,
} from '../src/lib/home-hero'
import { organizationLd, productLd } from '../src/lib/jsonld'
import type { ProductWithRelations, ProductVariant } from '../src/types'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const config: CampaignConfig = {
  id: 'yilbasi-2026',
  label: 'Yılbaşı indirimi',
  percent: 30,
  startsAt: '2026-12-05T00:00:00+03:00',
  endsAt: '2026-12-31T23:59:59+03:00',
  lowStockThreshold: 10,
}

const start = Date.parse(config.startsAt)
const end = Date.parse(config.endsAt)
const istanbulEnd = Date.parse('2026-12-31T23:59:59+03:00')
const utcSame = Date.parse('2026-12-31T20:59:59Z')

assert(istanbulEnd === utcSame, 'Europe/Istanbul bitiş = 20:59:59Z')
assert(end === istanbulEnd, 'kampanya bitişi 31.12.2026 23:59 +03')
assert(isCampaignActive(end, config) === true, 'bitiş anı dahil')
assert(isCampaignActive(end + 1000, config) === false, 'bitiş + 1 sn kapalı')
assert(isCampaignActive(start - 1, config) === false, 'başlangıç öncesi kapalı')
assert(isCampaignActive(start, config) === true, 'başlangıç anı açık')

const on = { campaignHeroEnabled: true, config, preference: null as string | null }
const off = { ...on, campaignHeroEnabled: false }

assert(resolveHomeHeroId({ ...on, now: end }) === 'kis', 'pencerede yılbaşı görseli')
assert(resolveHomeHeroId({ ...on, now: end + 1 }) === 'saitabat', 'bitince Saitabat')
assert(resolveHomeHeroId({ ...on, now: start - 1 }) === 'saitabat', 'öncesi Saitabat')
assert(resolveHomeHeroId({ ...off, now: end }) === 'saitabat', 'görsel anahtarı kapalı')
assert(resolveHomeHeroId({ ...on, now: end, preference: 'matcha' }) === 'matcha', 'matcha kilit')
assert(resolveHomeHeroId({ ...on, now: end, preference: 'signature' }) === 'signature', 'signature kilit')
assert(resolveHomeHeroId({ ...on, now: end + 1, preference: 'kis' }) === 'saitabat', 'kis tercihi bitince düşer')
assert(resolveHomeHeroId({ ...on, now: start, preference: 'saitabat' }) === 'saitabat', 'saitabat tercihi kampanyayı ezmez görseli')

assert(reconcileHomeHeroId('kis', end + 1000, on) === 'saitabat', 'SSR kis, istemci bitiş sonrası')
assert(reconcileHomeHeroId('saitabat', end - 1000, on) === 'kis', 'SSR saitabat, istemci hâlâ pencerede')
assert(reconcileHomeHeroId('matcha', end + 1000, { ...on, preference: 'matcha' }) === 'matcha', 'kilit bozulmaz')

assert(homeOpeningCacheIsStale(end - 1000, end + 1000, on) === true, 'sınırı aşan önbellek bayat')
assert(homeOpeningCacheIsStale(end - 5000, end - 1000, on) === false, 'pencere içi önbellek taze')
assert(homeOpeningRevalidateSeconds(end - 20_000, on) === 20, 'bitişe 20 sn')
assert(homeOpeningRevalidateSeconds(end - 120_000, on) === 60, 'tavan 60 sn')
assert(homeOpeningRevalidateSeconds(end + 1000, on) === 3600, 'bitince evergreen')

const live = getCampaignConfig()
assert(live.percent === 30 || live.percent > 0, 'kampanya yüzdesi okunur')
assert(live.endsAt.includes('2026-12-31') || Date.parse(live.endsAt) > 0, 'bitiş tarihi var')

function srcsOf(id: HomeHeroId): string[] {
  return heroAssetSrcs(getHomeHeroSpec(id, 'tr'))
}

const saitabat = getHomeHeroSpec('saitabat', 'tr')
assert(saitabat.primaryHref === '/kategori/bal', 'birincil ballar')
assert(saitabat.primaryLabel === 'Balları keşfet', 'birincil etiket')
assert(saitabat.secondaryHref === '/hikaye', 'ikincil hikaye')
assert(saitabat.desktop.src === '/headers/saitabat-desktop.webp', 'masaüstü saitabat')
assert(saitabat.desktop.width === 2400 && saitabat.desktop.height === 1032, 'saitabat masaüstü ölçü')
assert(saitabat.mobile?.src === '/headers/saitabat-mobile.webp', 'mobil saitabat')
assert(saitabat.mobile?.width === 1200 && saitabat.mobile?.height === 675, 'saitabat mobil ölçü')
assert(!srcsOf('saitabat').some((s) => s.includes('yilbasi') || s.includes('matcha') || s.includes('signature')), 'saitabat başka görsel taşımaz')
assert(!srcsOf('kis').some((s) => s.includes('/thumbs/')), 'hero thumb kullanmaz')
const kis = getHomeHeroSpec('kis', 'tr')
assert(kis.primaryHref === '/urun/kis-isigi-yilbasi', 'kis birincil seçki ürünü')
assert(
  kis.imageAlt.includes('Superblend 5') && kis.imageAlt.includes('Vitalis Chestnut+'),
  'kis alt metni dört kavanoz',
)
assert(
  srcsOf('kis').join(',') === `${kis.desktop.src},${kis.mobile?.src}`,
  'yalnız kış görselleri (sürüm parametresi)',
)
assert(
  kis.desktop.src.includes('?v=') && kis.mobile?.src.includes('?v=') === true,
  'kis CDN sürümü',
)
assert(srcsOf('matcha').join(',') === '/headers/matcha-desktop.webp,/headers/matcha-mobile.webp', 'matcha çifti')
assert(srcsOf('signature').join(',') === '/headers/signature-desktop.webp,/headers/signature-mobile.webp', 'signature çifti')
assert(new Set([...srcsOf('saitabat'), ...srcsOf('kis'), ...srcsOf('matcha'), ...srcsOf('signature')]).size === 8, 'dört açılış ayrı dosya')

assert(HOME_LINK_LABEL === 'Dr. Şenol Shop – Ana sayfa', 'erişilebilir ad')
assert(SIGNATURE_RATIO.width / SIGNATURE_RATIO.height === 392 / 177, 'imza oranı')
assert(HEADER_METRICS.logoDesktop === 117 && HEADER_METRICS.logoMobile === 95 && HEADER_METRICS.logoNarrow === 84, 'logo genişlik')
assert(HEADER_METRICS.barDesktop === 86 && HEADER_METRICS.barMobile === 63, 'menü yüksekliği')
assert(HEADER_METRICS.noticeDesktop === 34 && HEADER_METRICS.noticeMobile === 30, 'duyuru yüksekliği')
assert(HEADER_METRICS.tool === 44, 'araç hedefi')

const org = organizationLd()
assert(String(org.logo).endsWith(ORGANIZATION_LOGO_PATH), 'Organization kare ikon')
assert(!String(org.logo).endsWith('/icon.svg'), 'eski icon.svg logo değil')

const variant = {
  id: 'v',
  product_id: 'p',
  label: '355 g',
  price: 1000,
  discount_price: null,
  stock_quantity: 4,
  is_active: true,
} as ProductVariant

const product = {
  id: 'p',
  slug: 'cam-bali',
  name: 'Çam Balı',
  description: 'Çam balı.',
  short_desc: 'kısa açıklama vitrinde yok',
  image_url: '/thumbs/cam-bali/355/0.webp',
  variants: [variant],
} as ProductWithRelations

const during = productLd(product, end)
const after = productLd(product, end + 1000)
const duringOffer = during.offers as { price: string; priceValidUntil?: string }
const afterOffer = after.offers as { price: string; priceValidUntil?: string }
const expected = roundMoney((1000 * (100 - config.percent)) / 100)

assert(Number(duringOffer.price) === expected, 'JSON-LD kampanya fiyatı')
assert(duringOffer.priceValidUntil === '2026-12-31', 'JSON-LD priceValidUntil')
assert(Number(afterOffer.price) === 1000, 'bitince liste fiyatı')
assert(afterOffer.priceValidUntil === undefined, 'bitince priceValidUntil yok')
assert(!JSON.stringify(during).includes('kısa açıklama'), 'short_desc JSON-LD açıklamasına düşmez')

console.log('OK: pr3 home opening tests passed')
