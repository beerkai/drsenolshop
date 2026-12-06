import type { MirasJournalPost } from './types'
import { SEO_POST_EXTRA_SECTIONS } from './seo-posts-append'

export function withExtraSections(post: MirasJournalPost): MirasJournalPost {
  const extra = SEO_POST_EXTRA_SECTIONS[post.slug]
  if (!extra?.length) return post
  return { ...post, sections: [...(post.sections ?? []), ...extra] }
}