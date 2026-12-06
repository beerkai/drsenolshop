import type { Metadata } from 'next'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import StaticPageLayout from '@/components/StaticPageLayout'
import {
  formatMirasJournalDate,
  listMirasJournalPosts,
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
    images: [{ url: '/blog/ham-bal-cesitleri-cover.webp', alt: 'Dr. Şenol Shop blog' }],
  },
  alternates: {
    types: {
      'application/rss+xml': `${getSiteUrl()}/feed.xml`,
    },
  },
})

export default function BlogPage() {
  const published = listPublishedMirasJournalPosts()
  const drafts = listMirasJournalPosts().filter((p) => p.status === 'draft')

  return (
    <StaticPageLayout
      eyebrow="Blog"
      title="Saitabat'tan notlar"
      intro="Ham bal, laboratuvar, mutfak ve hediye fikirleri — arama niyetine uygun rehberler ve hasat günlüğü yazıları."
      breadcrumbs={[{ label: 'Blog' }]}
    >
      <p
        style={{
          fontFamily: 'var(--font-body-md)',
          fontSize: '13px',
          color: 'var(--color-on-surface-variant)',
          marginBottom: '16px',
        }}
      >
        <a href="/feed.xml" style={{ color: 'var(--color-honey-amber)' }}>
          RSS beslemesi
        </a>
      </p>
      <style>{`
        .blog-list {
          display: flex;
          flex-direction: column;
          margin-top: 8px;
        }
        .blog-card {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 20px;
          padding: 22px 0;
          border-bottom: 1px solid var(--color-hairline-light);
          text-decoration: none;
          color: inherit;
          transition: opacity 0.2s ease;
        }
        .blog-card:first-child {
          border-top: 1px solid var(--color-hairline-light);
        }
        .blog-card:hover { opacity: 0.82; }
        .blog-card:focus-visible {
          outline: 2px solid var(--color-honey-amber);
          outline-offset: 4px;
        }
        .blog-card--no-thumb {
          grid-template-columns: 1fr;
        }
        @media (max-width: 640px) {
          .blog-card {
            grid-template-columns: 1fr;
            padding: 16px 0;
          }
          .blog-card-thumb { max-height: 180px; object-fit: cover; width: 100%; }
        }
      `}</style>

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
                style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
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
        {drafts.length > 0 ? (
          <>
            <p
              style={{
                marginTop: '32px',
                fontFamily: 'var(--font-nav-caps)',
                fontSize: '11px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--color-on-surface-variant)',
              }}
            >
              Taslaklar (sahip onayı)
            </p>
            {drafts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card blog-card--no-thumb">
                <div>
                  <BlogCardMeta post={post} draft />
                  <h2 className="blog-card-title">{post.title}</h2>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </>
        ) : null}
      </div>
      <style>{`
        .blog-card-title {
          font-family: var(--font-headline-sm);
          font-size: clamp(22px, 4vw, 28px);
          font-weight: 500;
          margin: 0 0 8px;
          color: var(--color-on-surface);
        }
        .blog-card-excerpt {
          font-family: var(--font-body-md);
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
          color: var(--color-on-surface-variant);
        }
        .blog-card-cta {
          display: inline-block;
          margin-top: 12px;
          font-family: var(--font-label-spec);
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--color-on-surface);
        }
      `}</style>
    </StaticPageLayout>
  )
}

function BlogCardMeta({
  post,
  draft,
}: {
  post: { category: string; publishedAt: string }
  draft?: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px 16px',
        alignItems: 'baseline',
        marginBottom: '8px',
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-label-spec)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--color-honey-amber)',
        }}
      >
        {post.category}
        {draft ? ' · Taslak' : ''}
      </span>
      <time
        dateTime={post.publishedAt}
        style={{
          fontFamily: 'var(--font-label-spec)',
          fontSize: '11px',
          color: 'var(--color-on-surface-variant)',
        }}
      >
        {formatMirasJournalDate(post.publishedAt)}
      </time>
    </div>
  )
}