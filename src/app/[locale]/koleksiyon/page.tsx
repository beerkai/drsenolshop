import { Suspense } from 'react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CategoryHero from '@/components/category/CategoryHero'
import CategoryPageClient from './CategoryPageClient'
import { getProducts } from '@/lib/products'
import { getCategoryWithProductCount } from '@/lib/categories'
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from '@/lib/goldylium-catalog'
import { withCanonical } from '@/lib/seo'
import { collectionHeroEyebrow } from '@/lib/saitabat-provenance'

export const revalidate = 3600
export const dynamic = 'force-static'

export const metadata = withCanonical('/koleksiyon', {
  title: 'Koleksiyon',
  description: 'Ham bal ve Superblend karışımları: tüm ürünler.',
})

export default async function KoleksiyonPage() {
  const inStockOnly = true
  const sortBy = 'newest' as const

  const [{ products, total }, categories, catalogTotal] = await Promise.all([
    getProducts({
      isActive: true,
      inStockOnly,
      limit: 12,
      orderBy: sortBy,
      excludeCategorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
    }),
    getCategoryWithProductCount(),
    getProducts({
      isActive: true,
      limit: 1,
      offset: 0,
      excludeCategorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
    }),
  ])

  const totalAllProducts = catalogTotal.total

  return (
    <>
      <Header />
      <main className="brand-ui min-h-screen w-full bg-surface">
        <CategoryHero
          title="Tüm"
          titleAccent="Koleksiyon"
          titleAccentLang="tr"
          totalProducts={totalAllProducts}
          eyebrow={collectionHeroEyebrow()}
        />
        <Suspense fallback={<div className="min-h-[400px] bg-surface" aria-hidden />}>
          <CategoryPageClient
            initialProducts={products}
            initialTotal={total}
            categories={categories}
            activeCategorySlug={null}
            totalAllProducts={totalAllProducts}
            initialInStockOnly={inStockOnly}
            initialSort={sortBy}
            excludeGoldyliumFromCatalog
            catalogScope="honey"
            showStockFilterCountLine
          />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}