import { requireAdmin } from '@/lib/admin-auth'
import { getLinksPageConfig } from '@/lib/cms/links-page-config'
import { getProducts } from '@/lib/products'
import LinksFeaturedEditor from './LinksFeaturedEditor'

export const dynamic = 'force-dynamic'

export default async function AdminLinksPage() {
  await requireAdmin()

  const [config, { products }] = await Promise.all([
    getLinksPageConfig(),
    getProducts({ isActive: true, limit: 300, orderBy: 'name' }),
  ])

  const options = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
  }))

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Instagram vitrini</p>
        <h1 className="pn-display pn-page-title">/links öne çıkan ürünler</h1>
        <p className="pn-page-lead">
          Biyografi bağlantısından gelen ziyaretçilerin gördüğü ürün kartları. Sırayı günlük Reels paylaşımına göre
          buradan değiştirin; fiyat ve stok canlı katalogdan gelir.
        </p>
      </header>

      <LinksFeaturedEditor initialConfig={config} products={options} />
    </div>
  )
}