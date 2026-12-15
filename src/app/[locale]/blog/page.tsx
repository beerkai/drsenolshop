import type { Metadata } from 'next'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import StaticPageLayout from '@/components/StaticPageLayout'
import {
  formatMirasJournalDate,
  listPublishedMirasJournalPosts,
} from '@/lib/miras-journal'
import { withCanonical } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site-url'

export const revalidate = 86400
export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/blog', {
  title: 'Blog',
  description:
    'Ham bal, analiz raporları, saklama, Superblend ve hediye rehberleri. Saitabat kökenli içerikler; sağlık vaadi yok, bilim ve mutfak odağı.',
  openGraph: {
    type: 'website',
  },
  alternates: {
    types: {
      'application/rss+xml': `${getSiteUrl()}/feed.xml`,
    },
  },
})

export default function BlogPage() {
  const published = listPublishedMirasJournalPosts()

  return (
    <StaticPageLayout
      eyebrow="Blog"
      title="Saitabat'tan notlar"
      intro="Ham bal, laboratuvar, mutfak ve hediye fikirleri — arama niyetine uygun rehberler ve hasat günlüğü yazıları."
      breadcrumbs={[{ label: 'Blog' }]}
    >
      <p className="mb-space-md font-body-md text-body-md text-on-surface-variant">
        <a href="/feed.xml" className="static-info-link">
          RSS beslemesi
        </a>
      </p>

      <div className="blog-list">
        {published.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className={post.coverImage ? 'blog-card' : 'blog-card blog-card--no-thumb'}
          >
            {post.coverImage ? (
              <Image
                className="blog-card-thumb"
                src={post.coverImage}
                alt=""
                width={240}
                height={160}
                sizes="120px"
                style={{ width: '100%', height: 'auto', objectFit: 'cover', borderRadius: 'var(--brand-radius-lg)' }}
              />
            ) : null}
            <div>
              <BlogCardMeta post={post} />
              <h2 className="blog-card-title">{post.title}</h2>
              <p className="blog-card-excerpt">{post.excerpt}</p>
              <span className="blog-card-cta">Devamını oku →</span>
            </div>
          </Link>
        ))}
      </div>
    </StaticPageLayout>
  )
}

function BlogCardMeta({
  post,
}: {
  post: { category: string; publishedAt: string }
}) {
  return (
    <div className="blog-card-meta">
      <span className="blog-card-meta-category">{post.category}</span>
      <time className="blog-card-meta-date" dateTime={post.publishedAt}>
        {formatMirasJournalDate(post.publishedAt)}
      </time>
    </div>
  )
}