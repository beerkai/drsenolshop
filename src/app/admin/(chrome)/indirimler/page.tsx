import { requireAdmin } from '@/lib/admin-auth'
import { listCategoriesAdmin, listProducts } from '@/lib/admin-data'
import CatalogDiscountsClient from './CatalogDiscountsClient'

export default async function AdminCatalogDiscountsPage() {
  await requireAdmin()
  const [categoriesRaw, { products }] = await Promise.all([
    listCategoriesAdmin(),
    listProducts({ limit: 400, offset: 0, orderBy: 'name', status: 'active' }),
  ])

  const categories = categoriesRaw.map((c) => ({ id: c.id, name: c.name }))
  const productPicker = products.map((p) => ({ id: p.id, name: p.name }))

  return <CatalogDiscountsClient categories={categories} products={productPicker} />
}