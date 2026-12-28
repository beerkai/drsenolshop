export const STATUS_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'pending', label: 'Bekliyor' },
  { value: 'paid', label: 'Ödendi' },
  { value: 'preparing', label: 'Hazırlanıyor' },
  { value: 'shipped', label: 'Kargoda' },
  { value: 'delivered', label: 'Teslim' },
  { value: 'cancelled', label: 'İptal' },
] as const

export const BRAND_FILTERS = [
  { value: '', label: 'Tüm markalar' },
  { value: 'drsenol', label: 'Dr. Şenol' },
  { value: 'goldylium', label: 'Goldylium' },
] as const

export const TEST_FILTERS = [
  { value: '', label: 'Tüm siparişler' },
  { value: 'real', label: 'Gerçek' },
  { value: 'test', label: 'Test' },
] as const

export type OrdersFilterState = {
  status?: string
  q?: string
  brand?: string
  test?: string
  page?: number
}

export function buildOrdersListHref(state: OrdersFilterState): string {
  const params = new URLSearchParams()
  if (state.status) params.set('status', state.status)
  if (state.q?.trim()) params.set('q', state.q.trim())
  if (state.brand) params.set('brand', state.brand)
  if (state.test) params.set('test', state.test)
  if (state.page && state.page > 1) params.set('page', String(state.page))
  const qs = params.toString()
  return `/admin/siparisler${qs ? `?${qs}` : ''}`
}

export function statusFilterLabel(value: string | undefined): string | null {
  if (!value) return null
  return STATUS_FILTERS.find((f) => f.value === value)?.label ?? value
}

export function brandFilterLabel(value: string | undefined): string | null {
  if (!value) return null
  return BRAND_FILTERS.find((f) => f.value === value)?.label ?? value
}

export function testFilterLabel(value: string | undefined): string | null {
  if (!value) return null
  return TEST_FILTERS.find((f) => f.value === value)?.label ?? value
}