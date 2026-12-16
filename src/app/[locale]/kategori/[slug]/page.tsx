import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CategoryHero from '@/components/category/CategoryHero'
import CategoryPageClient from '@/app/[locale]/koleksiyon/CategoryPageClient'
import { getProducts } from '@/lib/products'
import { getAllCategories, getCategoryBySlug, getCategoryWithProductCount } from '@/lib/categories'
import {
  GOLDYLIUM_CATALOG_ROOT_SLUG,
  isGoldyliumCatalogSlug,
} from '@/lib/catalog-scope'
import { isSupabaseConfigured } from '@/lib/supabase'
import { withCanonical } from '@/lib/seo'
import { categoryHeroEyebrowForSlug } from '@/lib/category-hero-eyebrow'
import { INTRO_CATEGORY_NAME, INTRO_CATEGORY_SLUG } from '@/lib/intro-packages'
import { listIntroStorefrontProducts } from '@/lib/intro-package-catalog'

export const revalidate = 60
export const dynamic = 'force-static'

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) return [{ slug: INTRO_CATEGORY_SLUG }]
  const categories = await getAllCategories()
  const slugs = categories.map((c) => c.slug)
  if (!slugs.includes(INTRO_CATEGORY_SLUG)) slugs.push(INTRO_CATEGORY_SLUG)
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category && slug === INTRO_CATEGORY_SLUG) {
    return withCanonical(`/kategori/${INTRO_CATEGORY_SLUG}`, {
      title: INTRO_CATEGORY_NAME,
      description:
        'Klasik Tanışma Paketi ve Dağ ve Orman Tanışma Paketi. Her biri 3 × 355 g, siyah özel kutuda.',
    })
  }
  if (!category) {
    return { title: 'Kategori Bulunamadı · Dr. Şenol Shop' }
  }
  const description =
    category.meta_description ||
    category.description ||
    `${category.name}: ham bal ve arı ürünleri.`
  return withCanonical(`/kategori/${category.slug}`, {
    title: category.meta_title || category.name,
    description,
  })
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const inStockOnly = true
  const sortBy = 'newest' as const

  const category = await getCategoryBySlug(slug)

  if (!category && slug === INTRO_CATEGORY_SLUG) {
    const products = (await listIntroStorefrontProducts()).filter((product) => (product.stock_quantity ?? 0) > 0)
    const allCategories = isSupabaseConfigured() ? await getCategoryWithProductCount() : []
    return (
      <>
        <Header />
        <main className="brand-ui min-h-screen w-full bg-surface">
          <CategoryHero
            title={INTRO_CATEGORY_NAME}
            description="Üç adet 355 g kavanoz, 1.065 g net. Altın petek desenli siyah kutu pakete dahildir."
            totalProducts={products.length}
            titleLang="tr"
            categorySlug={INTRO_CATEGORY_SLUG}
          />
          <Suspense fallback={<div className="min-h-[400px] bg-surface" aria-hidden />}>
            <CategoryPageClient
              initialProducts={products}
              initialTotal={products.length}
              categories={allCategories}
              activeCategorySlug={slug}
              totalAllProducts={products.length}
              scopeTotalUnfiltered={products.length}
              initialInStockOnly={inStockOnly}
              initialSort={sortBy}
              catalogScope="honey"
              showStockFilterCountLine
            />
          </Suspense>
        </main>
        <Footer />
      </>
    )
  }

  if (!category) {
    notFound()
  }

  const isEnglishCategory = !/[ğüşıöçĞÜŞİÖÇ]/.test(category.name)

  const allCategories = await getCategoryWithProductCount()
  const inPerfume = isGoldyliumCatalogSlug(allCategories, slug)
  const isPerfumeRoot = slug === GOLDYLIUM_CATALOG_ROOT_SLUG

  const scopeQuery = isPerfumeRoot
    ? { categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG }
    : { categorySlug: slug }

  const [{ products, total }, scopeUnfiltered, catalogTotal] = await Promise.all([
    getProducts({
      ...scopeQuery,
      isActive: true,
      inStockOnly,
      limit: 12,
      orderBy: sortBy,
    }),
    getProducts({
      ...scopeQuery,
      isActive: true,
      inStockOnly: false,
      limit: 1,
    }),
    inPerfume
      ? getProducts({
          categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
          isActive: true,
          limit: 1,
        })
      : getProducts({
          isActive: true,
          limit: 1,
          excludeCategorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
        }),
  ])

  return (
    <>
      <Header />
      <main className="brand-ui min-h-screen w-full bg-surface">
        <CategoryHero
          title={category.name}
          description={category.description || undefined}
          totalProducts={scopeUnfiltered.total}
          eyebrow={categoryHeroEyebrowForSlug(category.slug)}
          titleLang={isEnglishCategory ? 'en' : 'tr'}
          categorySlug={category.slug}
        />
        <Suspense fallback={<div className="min-h-[400px] bg-surface" aria-hidden />}>
          <CategoryPageClient
            initialProducts={products}
            initialTotal={total}
            categories={allCategories}
            activeCategorySlug={slug}
            totalAllProducts={catalogTotal.total}
            scopeTotalUnfiltered={scopeUnfiltered.total}
            initialInStockOnly={inStockOnly}
            initialSort={sortBy}
            catalogScope={inPerfume ? 'perfume' : 'honey'}
            categoryTreeRootSlug={isPerfumeRoot ? GOLDYLIUM_CATALOG_ROOT_SLUG : null}
            showStockFilterCountLine
          />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}