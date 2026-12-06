// Yayınlanmış yazılardaki /urun/slug bağlantıları → ürün sayfası iç linki.
// Modül yüklenince bir kez indekslenir; istek başına tarama yok.

import { listPublishedMirasJournalPosts } from '@/lib/miras-journal'
import type { MirasJournalPost } from '@/lib/blog/types'

export interface ProductBlogMention {
  slug: string
  title: string
}

function postText(post: MirasJournalPost): string {
  const parts: string[] = []
  if (post.body) parts.push(...post.body)
  for (const section of post.sections ?? []) {
    if (section.heading) parts.push(section.heading)
    parts.push(...section.paragraphs)
  }
  for (const item of post.faq ?? []) {
    parts.push(item.question, item.answer)
  }
  return parts.join('\n')
}

const mentionsByProduct = new Map<string, ProductBlogMention[]>()

for (const post of listPublishedMirasJournalPosts()) {
  const seen = new Set<string>()
  const re = /\/urun\/([a-z0-9-]+)/gi
  const text = postText(post)
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    const productSlug = match[1].toLowerCase()
    if (seen.has(productSlug)) continue
    seen.add(productSlug)
    const list = mentionsByProduct.get(productSlug) ?? []
    list.push({ slug: post.slug, title: post.title })
    mentionsByProduct.set(productSlug, list)
  }
}

export function blogPostsForProduct(productSlug: string): ProductBlogMention[] {
  return mentionsByProduct.get(productSlug.trim().toLowerCase()) ?? []
}
