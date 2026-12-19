import { requireAdmin } from '@/lib/admin-auth'
import { listOrders, parseAdminBrandFilter, parseTestOrderListFilter } from '@/lib/admin-data'
import { RecentOrdersTable } from '@/components/admin/dashboard/RecentOrdersTable'
import Link from 'next/link'
import OrdersSearchForm from './OrdersSearchForm'

const STATUS_FILTERS = [
  { value: '',           label: 'Tümü' },
  { value: 'pending',    label: 'Bekliyor' },
  { value: 'paid',       label: 'Ödendi' },
  { value: 'preparing',  label: 'Hazırlanıyor' },
  { value: 'shipped',    label: 'Kargoda' },
  { value: 'delivered',  label: 'Teslim' },
  { value: 'cancelled',  label: 'İptal' },
]

const BRAND_FILTERS = [
  { value: '', label: 'Tüm markalar' },
  { value: 'drsenol', label: 'Dr. Şenol' },
  { value: 'goldylium', label: 'Goldylium' },
] as const

const TEST_FILTERS = [
  { value: '', label: 'Tüm siparişler' },
  { value: 'real', label: 'Gerçek' },
  { value: 'test', label: 'Test' },
] as const

type SP = Promise<{ status?: string; page?: string; q?: string; brand?: string; test?: string }>

export default async function AdminOrdersPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const status = sp.status || undefined
  const search = sp.q || ''
  const brand = parseAdminBrandFilter(sp.brand)
  const testFilter = parseTestOrderListFilter(sp.test)
  const page = Math.max(1, Number(sp.page) || 1)
  const limit = 30
  const offset = (page - 1) * limit

  const { orders, total } = await listOrders({ status, search, brand, testFilter, limit, offset })
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div>
      {/* Başlık */}
      <div style={{ marginBottom: '24px' }}>
        <p className="pn-eyebrow" style={{ marginBottom: '12px' }}>Yönetim</p>
        <h1 className="pn-display" style={{ fontSize: '28px', fontWeight: 500, lineHeight: 1.1, color: 'var(--ad-fg)', margin: 0 }}>
          Siparişler <span style={{ color: 'var(--ad-fg-faint)', fontFamily: 'var(--font-jetbrains), monospace', fontSize: '0.55em', letterSpacing: '0.1em', marginLeft: '8px' }}>{total}</span>
        </h1>
      </div>

      <OrdersSearchForm initial={search} status={status} brand={sp.brand} test={sp.test} />

      <div className="pn-theme-tabs" style={{ marginBottom: '12px' }}>
        {BRAND_FILTERS.map((f) => {
          const isActive = (sp.brand ?? '') === f.value
          const params = new URLSearchParams()
          if (status) params.set('status', status)
          if (search) params.set('q', search)
          if (f.value) params.set('brand', f.value)
          if (sp.test) params.set('test', sp.test)
          const href = `/admin/siparisler${params.toString() ? '?' + params.toString() : ''}`
          return (
            <Link
              key={f.value || 'all'}
              href={href}
              className={isActive ? 'pn-theme-tab pn-theme-tab--active' : 'pn-theme-tab'}
            >
              {f.label}
            </Link>
          )
        })}
      </div>

      <div className="pn-theme-tabs" style={{ marginBottom: '12px' }}>
        {TEST_FILTERS.map((f) => {
          const isActive = (sp.test ?? '') === f.value
          const params = new URLSearchParams()
          if (status) params.set('status', status)
          if (search) params.set('q', search)
          if (sp.brand) params.set('brand', sp.brand)
          if (f.value) params.set('test', f.value)
          const href = `/admin/siparisler${params.toString() ? '?' + params.toString() : ''}`
          return (
            <Link
              key={f.value || 'all'}
              href={href}
              className={['pn-btn', 'pn-btn-sm', isActive ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}
            >
              {f.label}
            </Link>
          )
        })}
      </div>

      {/* Filtre çubuğu */}
      <div className="pn-theme-tabs" style={{ marginBottom: '20px' }}>
        {STATUS_FILTERS.map((f) => {
          const isActive = (status ?? '') === f.value
          const params = new URLSearchParams()
          if (f.value) params.set('status', f.value)
          if (search) params.set('q', search)
          if (sp.brand) params.set('brand', sp.brand)
          if (sp.test) params.set('test', sp.test)
          const href = `/admin/siparisler${params.toString() ? '?' + params.toString() : ''}`
          return (
            <Link key={f.value || 'all'} href={href}
              className={['pn-btn', 'pn-btn-sm', isActive ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}>
              {f.label}
            </Link>
          )
        })}
      </div>

      <RecentOrdersTable orders={orders} />

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const isActive = p === page
            const params = new URLSearchParams()
            if (status) params.set('status', status)
            if (search) params.set('q', search)
            if (sp.brand) params.set('brand', sp.brand)
            if (sp.test) params.set('test', sp.test)
            if (p > 1) params.set('page', String(p))
            const href = `/admin/siparisler${params.toString() ? '?' + params.toString() : ''}`
            return (
              <Link key={p} href={href}
                className={['pn-btn', 'pn-btn-sm', isActive ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}>
                {p}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
