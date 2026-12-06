import { listPublishedMirasJournalPosts } from '@/lib/miras-journal'
import { getSiteUrl } from '@/lib/site-url'

const FEED_SELF_PATH = '/feed.xml'

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Yayındaki blog yazıları için RSS 2.0 gövdesi (Workers’ta statik). */
export function buildBlogRssXml(): string {
  const base = getSiteUrl()
  const posts = listPublishedMirasJournalPosts().slice(0, 40)
  const items = posts
    .map((post) => {
      const link = `${base}/blog/${post.slug}`
      const pub = new Date(`${post.publishedAt}T08:00:00Z`).toUTCString()
      return `<item>
  <title>${escapeXml(post.title)}</title>
  <link>${link}</link>
  <guid isPermaLink="true">${link}</guid>
  <pubDate>${pub}</pubDate>
  <description>${escapeXml(post.excerpt)}</description>
</item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Dr. Şenol Shop Blog</title>
  <link>${base}/blog</link>
  <description>Ham bal, analiz ve mutfak rehberleri</description>
  <language>tr</language>
  <atom:link href="${base}${FEED_SELF_PATH}" rel="self" type="application/rss+xml"/>
  ${items}
</channel>
</rss>`
}

export function blogRssResponse(): Response {
  return new Response(buildBlogRssXml(), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}