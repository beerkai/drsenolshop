import { blogRssResponse } from '@/lib/blog/rss-feed'

export const revalidate = 86400
export const dynamic = 'force-static'

/** Yaygın /blog/rss.xml beklentisi — içerik /feed.xml ile aynı (kanonik self link feed.xml). */
export async function GET() {
  return blogRssResponse()
}