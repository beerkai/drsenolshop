import { Suspense } from 'react'
import GoldyliumChrome from './GoldyliumChrome'
import CategoryPageClient from '@/app/[locale]/koleksiyon/CategoryPageClient'
import { getProducts } from '@/lib/products'
import { getCategoryWithProductCount } from '@/lib/categories'
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from '@/lib/goldylium-catalog'
import SectionHeading from '@/components/brand-ui/SectionHeading'
import Container from '@/components/brand-ui/Container'
import { withGoldyliumBrandName } from '@/lib/brand/display-brand'
import './goldylium-home.css'

export default async function GoldyliumCollectionPage({
  categorySlug = null,
}: {
  categorySlug?: string | null
} = {}) {
  const inStockOnly = true
  const sortBy = 'newest' as const
  const scoped = Boolean(categorySlug && categorySlug !== GOLDYLIUM_CATALOG_ROOT_SLUG)

  const [{ products, total }, allCategories, treeTotal] = await Promise.all([
    getProducts({
      ...(scoped
        ? { categorySlug: categorySlug! }
        : { categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG }),
      isActive: true,
      inStockOnly,
      limit: 12,
      orderBy: sortBy,
    }),
    getCategoryWithProductCount(),
    getProducts({
      categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
      isActive: true,
      limit: 1,
    }),
  ])

  return (
    <GoldyliumChrome>
      <Container className="goldylium-collection">
        <SectionHeading
          eyebrow="PARFÜM SEÇKİSİ"
          title={
            <>
              Tüm <span className="text-accent italic">kokular</span>
            </>
          }
        />
        <p style={{ color: 'var(--brand-color-on-surface-muted)', marginBottom: '1.5rem', maxWidth: '36rem' }}>
          Kadın, erkek ve unisex parfümler — Goldylium koleksiyonu.
        </p>
        <Suspense fallback={<div className="min-h-[320px]" aria-hidden />}>
          <div className="brand-ui" data-brand-preview="goldylium">
          <CategoryPageClient
            initialProducts={products.map(withGoldyliumBrandName)}
            initialTotal={total}
            categories={allCategories}
            activeCategorySlug={scoped ? categorySlug : GOLDYLIUM_CATALOG_ROOT_SLUG}
            totalAllProducts={treeTotal.total}
            initialInStockOnly={inStockOnly}
            initialSort={sortBy}
            categoryTreeRootSlug={GOLDYLIUM_CATALOG_ROOT_SLUG}
            catalogScope="perfume"
          />
          </div>
        </Suspense>
      </Container>
    </GoldyliumChrome>
  )
}