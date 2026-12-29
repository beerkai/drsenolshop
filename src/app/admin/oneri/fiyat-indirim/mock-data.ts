/** Statik öneri mock verisi — canlı DB ile bağlantısı yok. */

export const MOCK_PRODUCT = {
  name: 'Kekik Özel Üretim Balı',
  category: 'Süzme Ballar',
  slug: 'kekik-bali',
}

export const MOCK_VARIANTS = [
  { id: 'v1', label: '355 gr.', list: 1800, shelf: 1530, customer: 1260, stock: 500 },
  { id: 'v2', label: '850 gr.', list: 3500, shelf: 2975, customer: 2450, stock: 499 },
] as const

/** Aktif kampanya (env ile aynı mantık — yalnız görsel). */
export const MOCK_ACTIVE_CAMPAIGN = {
  id: 'yilbasi-2026',
  label: 'Yılbaşı indirimi',
  percent: 30,
  endsAt: '31 Ara 2026',
}

export const MOCK_DISCOUNT_PRESETS = [
  { id: 'none', label: 'Yok' },
  { id: 'p10', label: '%10' },
  { id: 'p15', label: '%15' },
  { id: 'p20', label: '%20' },
  { id: 'p25', label: '%25' },
  { id: 'p30', label: '%30', active: true },
  { id: 'custom', label: 'Özel %' },
  { id: 'fixed', label: 'Sabit TL' },
] as const

export const MOCK_CATALOG_DISCOUNTS = [
  {
    id: 'd1',
    name: 'Yılbaşı indirimi',
    scope: 'Tüm ürünler',
    percent: 30,
    status: 'active' as const,
    starts: '5 Ara 2026',
    ends: '31 Ara 2026',
    products: 48,
    source: 'kampanya',
  },
  {
    id: 'd2',
    name: 'Kozmetik haftası',
    scope: 'Kategori · Kozmetik',
    percent: 15,
    status: 'scheduled' as const,
    starts: '10 Oca 2027',
    ends: '17 Oca 2027',
    products: 12,
    source: 'kampanya',
  },
  {
    id: 'd3',
    name: 'Kekik balı özel',
    scope: '1 ürün · 2 varyant',
    percent: null as number | null,
    fixedNote: 'Varyant shelf fiyatı',
    status: 'active' as const,
    starts: '—',
    ends: '—',
    products: 1,
    source: 'ürün',
  },
  {
    id: 'd4',
    name: 'Yaz koleksiyonu',
    scope: 'Seçili ürünler',
    percent: 20,
    status: 'ended' as const,
    starts: '1 Haz 2026',
    ends: '30 Haz 2026',
    products: 6,
    source: 'kampanya',
  },
]