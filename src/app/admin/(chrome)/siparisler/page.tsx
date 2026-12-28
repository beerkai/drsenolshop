import { requireAdmin } from '@/lib/admin-auth'
import { listOrders, parseAdminBrandFilter, parseTestOrderListFilter } from '@/lib/admin-data'
import { RecentOrdersTable } from '@/components/admin/dashboard/RecentOrdersTable'
import Link from 'next/link'
import OrdersSearchForm from './OrdersSearchForm'
import { OrdersMobileChrome } from './OrdersMobileChrome'
import { BRAND_FILTERS, STATUS_FILTERS, TEST_FILTERS, buildOrdersListHref } from './orders-filters'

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

  const filterBase = { q: search || undefined, brand: sp.brand, test: sp.test }

  return (
    <div className="pn-page orders-view">
      <header className="pn-page-head orders-page-head">
        <p className="pn-eyebrow">Operasyon</p>
        <h1 className="pn-display pn-page-title">
          Siparişler{' '}
          <span className="pn-mono" style={{ color: 'var(--ad-fg-faint)', fontSize: '0.55em', marginLeft: '6px' }}>
            {total}
          </span>
        </h1>
      </header>

      <OrdersMobileChrome total={total} status={status} search={search} brand={sp.brand} test={sp.test} />

      <div className="orders-desktop-filters">
        <OrdersSearchForm initial={search} status={status} brand={sp.brand} test={sp.test} />

        <div className="pn-toolbar" style={{ marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
          {BRAND_FILTERS.map((f) => {
            const isActive = (sp.brand ?? '') === f.value
            const href = buildOrdersListHref({
              ...filterBase,
              status,
              brand: f.value || undefined,
            })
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

        <div className="pn-toolbar" style={{ marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
          {TEST_FILTERS.map((f) => {
            const isActive = (sp.test ?? '') === f.value
            const href = buildOrdersListHref({
              ...filterBase,
              status,
              test: f.value || undefined,
            })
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

        <div className="pn-toolbar" style={{ marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
          {STATUS_FILTERS.map((f) => {
            const isActive = (status ?? '') === f.value
            const href = buildOrdersListHref({
              ...filterBase,
              status: f.value || undefined,
            })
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
      </div>

      <div className="orders-list-shell orders-list-shell--thumb-pad">
        <RecentOrdersTable orders={orders} />
      </div>

      {totalPages > 1 && (
        <div className="orders-pagination" style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const isActive = p === page
            const href = buildOrdersListHref({
              ...filterBase,
              status,
              page: p,
            })
            return (
              <Link
                key={p}
                href={href}
                className={['pn-btn', 'pn-btn-sm', isActive ? 'pn-btn-primary' : 'pn-btn-secondary'].join(' ')}
              >
                {p}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}