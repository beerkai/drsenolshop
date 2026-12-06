import { blogRssResponse } from '@/lib/blog/rss-feed'

export const revalidate = 86400
export const dynamic = 'force-static'

export async function GET() {
  return blogRssResponse()
}