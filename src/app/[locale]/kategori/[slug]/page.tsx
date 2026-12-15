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
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import GoldyliumCollectionPage from '@/components/goldylium/GoldyliumCollectionPage'
import { redirect } from 'next/navigation'

export const revalidate = 3600
export const dynamic = 'force-static'

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) return []
  const categories = await getAllCategories()
  return categories.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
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

  if (!category) {
    notFound()
  }

  const allCategories = await getCategoryWithProductCount()
  const inPerfumeEarly = isGoldyliumCatalogSlug(allCategories, slug)

  if (isGoldyliumStorefront()) {
    if (!inPerfumeEarly) notFound()
    if (slug === GOLDYLIUM_CATALOG_ROOT_SLUG) {
      return <GoldyliumCollectionPage />
    }
    // Alt kategori: mevcut kategori sayfası yerine koleksiyon + filtre (basit yönlendirme)
    redirect(`/koleksiyon?category=${slug}`)
  }

  const isEnglishCategory = !/[ğüşıöçĞÜŞİÖÇ]/.test(category.name)

  const inPerfume = inPerfumeEarly
  const isPerfumeRoot = slug === GOLDYLIUM_CATALOG_ROOT_SLUG

  const [{ products, total }, catalogTotal] = await Promise.all([
    getProducts({
      ...(isPerfumeRoot
        ? { categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG }
        : { categorySlug: slug }),
      isActive: true,
      inStockOnly,
      limit: 12,
      orderBy: sortBy,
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
      <main className="min-h-screen w-full bg-surface">
        <CategoryHero
          title={category.name}
          description={category.description || undefined}
          totalProducts={total}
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
            initialInStockOnly={inStockOnly}
            initialSort={sortBy}
            catalogScope={inPerfume ? 'perfume' : 'honey'}
            categoryTreeRootSlug={isPerfumeRoot ? GOLDYLIUM_CATALOG_ROOT_SLUG : null}
          />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}