import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin-auth'
import { getProductDetailById } from '@/lib/admin-data'
import { getAllCategories } from '@/lib/categories'
import { IconExternal } from '@/components/admin/ui/Icon'
import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server'
import ProductEditForm from './ProductEditForm'

type Props = { params: Promise<{ id: string }> }

export default async function AdminProductEditPage({ params }: Props) {
  await requireAdmin()
  const { id } = await params
  const product = await getProductDetailById(id)
  if (!product) notFound()
  const [categories, catalogIndex] = await Promise.all([
    getAllCategories(),
    getCatalogDiscountIndexForPricing(),
  ])

  return (
    <div className="pn-page">
      <Link href="/admin/urunler" className="pn-back-link">
        ← Ürünler
      </Link>

      <header className="pn-page-head">
        <p className="pn-eyebrow">{product.category?.name ?? 'Ürün'}</p>
        <h1 className="pn-display pn-page-title">{product.name}</h1>
        <Link
          href={`/urun/${product.slug}`}
          target="_blank"
          style={{
            marginTop: '8px',
            fontSize: '13px',
            color: 'var(--ad-gold-deep)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: 500,
          }}
        >
          Siteyi görüntüle <IconExternal size={10} />
        </Link>
      </header>

      <ProductEditForm product={product} categories={categories} catalogIndex={catalogIndex} />
    </div>
  )
}
