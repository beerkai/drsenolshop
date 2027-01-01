import { ArrowUpRight } from 'lucide-react'
import type { InstagramFeedPost } from '@/lib/instagram/feed'
import type { InstagramCommunityContent, InstagramTile } from '@/types/editorial-home'
import { Container } from '@/components/brand-ui'

function isForeignPlaceholderSrc(src: string | undefined): boolean {
  if (!src) return true
  return src.includes('/design-preview/stitch-') || src.includes('lh3.googleusercontent.com/aida-public/')
}

type Props = {
  content: InstagramCommunityContent
  posts?: InstagramFeedPost[]
}

export default function HomeInstagramSection({ content, posts = [] }: Props) {
  const tiles: InstagramTile[] = posts
    .filter((post) => post.imageUrl && !isForeignPlaceholderSrc(post.imageUrl))
    .map((post) => ({
      id: post.id,
      href: post.href,
      hoverLabel: 'Görüntüle',
      image: { src: post.imageUrl, alt: post.alt },
    }))

  const followHref = content.followLink.href
  const followLabel = content.followLink.label || "Instagram'da @drsenol.shop"

  return (
    <section className="w-full border-t border-[var(--brand-color-outline)] bg-surface py-8 lg:py-10">
      <Container>
        <p className="mb-4 font-body-sm text-body-sm text-on-surface-variant">
          <a
            href={followHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:text-accent"
          >
            <span>{followLabel}</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </a>
        </p>

        {tiles.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {tiles.map((tile) => {
              const inner = (
                <>
                  <img
                    src={tile.image.src}
                    alt={tile.image.alt}
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[var(--brand-color-primary)]/35 px-2 text-center text-[var(--brand-color-on-primary)] opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="font-body-sm text-[0.6875rem]">{tile.hoverLabel}</span>
                  </div>
                </>
              )
              const className =
                'group relative aspect-square overflow-hidden rounded-brand-lg bg-surface-container'

              if (!tile.href) {
                return (
                  <div key={tile.id} className={className}>
                    {inner}
                  </div>
                )
              }
              return (
                <a
                  key={tile.id}
                  href={tile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={className}
                >
                  {inner}
                </a>
              )
            })}
          </div>
        ) : null}
      </Container>
    </section>
  )
}