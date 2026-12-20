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
    <div>
      <div style={{ marginBottom: 24 }}>
        <p className="pn-eyebrow" style={{ marginBottom: 12 }}>
          Instagram vitrini
        </p>
        <h1
          className="pn-display"
          style={{ fontSize: '28px', fontWeight: 500, lineHeight: 1.1, margin: 0 }}
        >
          /links öne çıkan ürünler
        </h1>
        <p style={{ marginTop: 8, fontSize: 13, color: 'var(--ad-fg-muted)', maxWidth: 560 }}>
          Biyografi bağlantısından gelen ziyaretçilerin gördüğü ürün kartları. Sırayı günlük Reels paylaşımına göre
          buradan değiştirin; fiyat ve stok canlı katalogdan gelir.
        </p>
      </div>

      <LinksFeaturedEditor initialConfig={config} products={options} />
    </div>
  )
}