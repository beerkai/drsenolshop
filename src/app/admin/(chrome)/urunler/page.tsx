import { requireAdmin } from '@/lib/admin-auth'
import { listProducts } from '@/lib/admin-data'
import ProductOrderList from './ProductOrderList'

type SP = Promise<{ q?: string; page?: string }>

export default async function AdminProductsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const search = sp.q?.trim() || undefined
  const page = Math.max(1, Number(sp.page) || 1)
  const limit = 50
  const offset = (page - 1) * limit

  const { products, total, ordered } = await listProducts({
    search,
    limit,
    offset,
    orderBy: 'display_order',
  })

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Katalog</p>
        <h1 className="pn-display pn-page-title">
          Ürünler{' '}
          <span className="pn-mono" style={{ color: 'var(--ad-fg-faint)', fontSize: '0.55em', marginLeft: '6px' }}>
            {total}
          </span>
        </h1>
      </header>

      <form method="get" className="pn-toolbar" style={{ maxWidth: '480px', gap: '8px' }}>
        <input
          type="search"
          name="q"
          defaultValue={search ?? ''}
          placeholder="Ürün ara (isim)…"
          className="pn-input"
          style={{ flex: 1, minWidth: 0 }}
          aria-label="Ürün ara"
        />
        <button type="submit" className="pn-btn pn-btn-secondary pn-btn-sm">
          Ara
        </button>
      </form>

      {products.length === 0 ? (
        <div className="pn-empty">
          <p className="pn-empty-title">Ürün bulunamadı.</p>
          {search && <p className="pn-empty-hint">&quot;{search}&quot; araması için sonuç yok.</p>}
        </div>
      ) : (
        <ProductOrderList products={products} canReorder={ordered} />
      )}
    </div>
  )
}
