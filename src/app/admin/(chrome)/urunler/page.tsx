import { requireAdmin } from '@/lib/admin-auth'
import {
  listCategoriesAdmin,
  listProducts,
  parseProductListSort,
  parseProductListStatus,
} from '@/lib/admin-data'
import ProductsPageClient from './ProductsPageClient'

type SP = Promise<{ q?: string; page?: string; status?: string; category?: string; sort?: string }>

export default async function AdminProductsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const search = sp.q?.trim() || undefined
  const status = parseProductListStatus(sp.status)
  const sort = parseProductListSort(sp.sort)
  const categoryId = sp.category?.trim() || undefined
  const page = Math.max(1, Number(sp.page) || 1)
  const limit = 50
  const offset = (page - 1) * limit

  const [categoriesRaw, { products, total, ordered }] = await Promise.all([
    listCategoriesAdmin(),
    listProducts({
      search,
      limit,
      offset,
      orderBy: sort === 'catalog' ? 'display_order' : 'name',
      status,
      categoryId,
    }),
  ])

  const categories = categoriesRaw.map((c) => ({ id: c.id, name: c.name }))

  const emptyHint =
    search || status !== 'all' || categoryId
      ? search
        ? `"${search}" araması veya filtreler için sonuç yok.`
        : 'Arama veya filtreleri değiştirmeyi deneyin.'
      : undefined

  return (
    <div className="pn-page urunler-view">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Katalog</p>
        <h1 className="pn-display pn-page-title">
          Ürünler{' '}
          <span className="pn-mono" style={{ color: 'var(--ad-fg-faint)', fontSize: '0.55em', marginLeft: '6px' }}>
            {total}
          </span>
        </h1>
      </header>

      <ProductsPageClient
        search={search ?? ''}
        status={status}
        categoryId={categoryId ?? null}
        sort={sort}
        categories={categories}
        products={products}
        total={total}
        ordered={ordered}
        emptyHint={emptyHint}
      />
    </div>
  )
}