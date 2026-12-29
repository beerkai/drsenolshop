import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ProductCard from '@/components/ProductCard'
import ProductDetailClient from '@/components/product/ProductDetailClient'
import { getProductBySlug, getProductsByCategory } from '@/lib/products'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  getProductDescription,
  getProductMetaTitle,
  getProductMetaDescription,
  getProductImage,
} from '@/types'
import { productDescriptionParagraphs } from '@/lib/product-description'
import { productLd, breadcrumbLd, toJsonLdScript } from '@/lib/jsonld'
import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server'
import { getApprovedReviews, getReviewStats } from '@/lib/reviews'
import ProductReviews from '@/components/product/ProductReviews'
import ProductTrustPanel from '@/components/product/ProductTrustPanel'
import { getShippingConfigCached } from '@/lib/site-settings'
import { withCanonical } from '@/lib/seo'
import { blogPostsForProduct } from '@/lib/blog/product-mentions'
import { Link } from '@/i18n/navigation'
import {
  readVariantIdFromSearchParams,
  resolveInitialVariantId,
} from '@/lib/product-variant-deep-link'

export const revalidate = 60
export const dynamicParams = true

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) {
    const { listFallbackProductSlugs } = await import('@/lib/catalog-fallback')
    const { introPackageSlugs } = await import('@/lib/intro-packages')
    return [...new Set([...listFallbackProductSlugs(), ...introPackageSlugs()])].map((slug) => ({ slug }))
  }
  const { data } = await getSupabase().from('products').select('slug').eq('is_active', true)
  const slugs = (data ?? [])
    .map((row) => row.slug)
    .filter((slug): slug is string => typeof slug === 'string' && slug.length > 0)
  const { introPackageSlugs } = await import('@/lib/intro-packages')
  for (const slug of introPackageSlugs()) {
    if (!slugs.includes(slug)) slugs.push(slug)
  }
  return slugs.map((slug) => ({ slug }))
}

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Ürün Bulunamadı' }
  const image = getProductImage(product)
  return withCanonical(`/urun/${product.slug}`, {
    title: getProductMetaTitle(product),
    description: getProductMetaDescription(product),
    openGraph: {
      type: 'website',
      images: image ? [{ url: image, alt: product.name }] : [],
    },
  })
}

export default async function UrunPage({ params, searchParams }: Props) {
  const { slug } = await params
  const sp = await searchParams
  const product = await getProductBySlug(slug)
  if (!product) notFound()
  const initialVariantId = resolveInitialVariantId(
    product.variants,
    readVariantIdFromSearchParams(sp),
  )

  const description = getProductDescription(product)
  const descriptionParagraphs = productDescriptionParagraphs(description)

  const [related, reviews, stats, shippingConfig, catalogIndex] = await Promise.all([
    product.category?.slug
      ? getProductsByCategory(product.category.slug, { limit: 4 })
      : Promise.resolve([]),
    getApprovedReviews(product.id, 20),
    getReviewStats(product.id),
    getShippingConfigCached(),
    getCatalogDiscountIndexForPricing(),
  ])
  const relatedProducts = related.filter((p) => p.id !== product.id).slice(0, 3)
  const relatedPosts = blogPostsForProduct(product.slug)

  const breadcrumbs: { label: string; href?: string }[] = [
    { label: 'Anasayfa', href: '/' },
    { label: 'Koleksiyon', href: '/koleksiyon' },
  ]
  if (product.category?.slug && product.category?.name) {
    breadcrumbs.push({ label: product.category.name, href: `/kategori/${product.category.slug}` })
  }
  breadcrumbs.push({ label: product.name, href: `/urun/${product.slug}` })

  // Product JSON-LD'ye AggregateRating ekle (varsa)
  const productSchema = productLd(product, Date.now(), catalogIndex) as Record<string, unknown>
  if (stats && stats.review_count > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: stats.avg_rating.toFixed(2),
      reviewCount: stats.review_count,
      bestRating: '5',
      worstRating: '1',
    }
  }

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript([productSchema, breadcrumbLd(breadcrumbs)]) }}
      />
      <main className="min-h-screen w-full bg-surface">
        <ProductDetailClient
          product={product}
          shippingConfig={shippingConfig}
          initialVariantId={initialVariantId}
        />

        <ProductTrustPanel
          className="hidden lg:block"
          productSlug={product.slug}
          labReportUrl={product.lab_report_url}
          limitedBatchLabel={product.limited_batch_label}
          originLocation={product.origin_location}
        />

        {descriptionParagraphs.length > 0 && (
          <section className="w-full border-t border-hairline-light bg-surface-container-low ed-section-y">
            <div className="ed-section-inner">
              <div className="mx-auto max-w-[760px]">
                <p className="mb-space-lg font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
                  Ürün Hakkında
                </p>

                <div className="ed-prose font-body-lg text-body-lg text-on-surface-variant">
                  {descriptionParagraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                {product.certifications && product.certifications.length > 0 && (
                  <div className="mt-space-lg flex flex-wrap gap-space-sm">
                    {product.certifications.map((cert, i) => (
                      <span
                        key={i}
                        className="border border-hairline-light px-2.5 py-1 font-label-spec text-label-spec uppercase tracking-[0.12em] text-honey-amber-text"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                )}

                {product.tags && product.tags.length > 0 && (
                  <div className="mt-space-md flex flex-wrap gap-space-sm">
                    {product.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="border border-hairline-light px-2 py-1 font-editorial-caption text-editorial-caption uppercase tracking-[0.1em] text-on-surface-variant"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <ProductReviews
          productId={product.id}
          productPath={`/urun/${product.slug}`}
          reviews={reviews}
          stats={stats}
        />

        {relatedPosts.length > 0 && (
          <section className="w-full border-t border-hairline-light bg-surface ed-section-y">
            <div className="ed-section-inner">
              <div className="ed-section-head">
                <div>
                  <span className="mb-1 block font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-honey-amber-text">
                    Blog
                  </span>
                  <h2 className="font-headline-lg text-headline-lg font-light text-on-surface">
                    Bu ürünü anlatan yazılar
                  </h2>
                </div>
              </div>
              <ul className="mt-space-md flex flex-col gap-space-sm">
                {relatedPosts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-body-md text-body-md text-on-surface underline decoration-honey-amber/50 underline-offset-4"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="w-full border-t border-hairline-light bg-surface ed-section-y">
            <div className="ed-section-inner">
              <div className="ed-section-head">
                <div>
                  <span className="mb-1 block font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-honey-amber-text">
                    Aynı Aileden
                  </span>
                  <h2 className="font-headline-lg text-headline-lg font-light text-on-surface">
                    Aynı koleksiyondan
                  </h2>
                </div>
                <p className="max-w-sm font-body-sm text-body-sm text-on-surface-variant">
                  Aynı kategorideki diğer kavanoz ve karışımlar.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {relatedProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    categoryOverride={product.category?.name ?? undefined}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
