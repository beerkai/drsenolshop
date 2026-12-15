import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import StaticPageLayout from '@/components/StaticPageLayout'
import { P, Eyebrow } from '@/components/StaticContent'
import BlogPostBody from '@/components/blog/BlogPostBody'
import {
  formatMirasJournalDate,
  getMirasJournalPost,
  listPublishedMirasJournalPosts,
} from '@/lib/miras-journal'
import { withCanonical } from '@/lib/seo'
import { blogPostingLd, breadcrumbLd, faqPageLd, toJsonLdScript } from '@/lib/jsonld'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { hideHoneyRouteOnGoldylium } from '@/lib/goldylium-honey-routes'
export const revalidate = 86400
export const dynamic = 'force-static'

type PageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return listPublishedMirasJournalPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  if (isGoldyliumStorefront()) {
    return { title: 'Sayfa bulunamadı', robots: { index: false, follow: false } }
  }
  const { slug } = await params
  const post = getMirasJournalPost(slug)
  if (!post) return { title: 'Yazı bulunamadı' }
  const title = post.metaTitle ?? post.title
  const description = post.metaDescription ?? post.excerpt
  const images = post.coverImage
    ? [{ url: post.coverImage, alt: post.coverImageAlt ?? post.title }]
    : undefined
  return withCanonical(`/blog/${post.slug}`, {
    title,
    description,
    robots: post.status === 'draft' ? { index: false, follow: false } : undefined,
    openGraph: {
      type: 'article',
      publishedTime: post.publishedAt,
      authors: ['Dr. Şenol Shop'],
      ...(images ? { images } : {}),
    },
  })
}

export default async function BlogPostPage({ params }: PageProps) {
  hideHoneyRouteOnGoldylium()
  const { slug } = await params
  const post = getMirasJournalPost(slug)
  if (!post) notFound()

  const related = (post.relatedSlugs ?? [])
    .map((s) => getMirasJournalPost(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.status !== 'draft'))
    .slice(0, 4)

  const breadcrumbItems = [
    { label: 'Blog', href: '/blog' },
    { label: post.title },
  ]

  const jsonLd: Record<string, unknown>[] = [
    breadcrumbLd(breadcrumbItems),
    blogPostingLd({
      slug: post.slug,
      title: post.metaTitle ?? post.title,
      description: post.metaDescription ?? post.excerpt,
      publishedAt: post.publishedAt,
      coverImage: post.coverImage,
      articleSection: post.category,
    }),
  ]
  if (post.faq?.length) jsonLd.push(faqPageLd(post.faq))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(jsonLd) }} />
      <StaticPageLayout
        eyebrow={post.category}
        title={post.title}
        intro={`${formatMirasJournalDate(post.publishedAt)} · Dr. Şenol Shop`}
        breadcrumbs={breadcrumbItems}
      >
        <BlogPostBody post={post} />

        {related.length > 0 ? (
          <>
            <Eyebrow>İlgili yazılar</Eyebrow>
            <ul style={{ margin: '0 0 24px', paddingLeft: '1.1rem' }}>
              {related.map((r) => (
                <li key={r.slug} style={{ marginBottom: '8px' }}>
                  <Link
                    href={`/blog/${r.slug}`}
                    style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}
                  >
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <Eyebrow>Blog</Eyebrow>
        <P>
          <Link href="/blog" style={{ color: 'var(--color-honey-amber)', textDecoration: 'underline' }}>
            ← Tüm yazılar
          </Link>
        </P>
      </StaticPageLayout>
    </>
  )
}