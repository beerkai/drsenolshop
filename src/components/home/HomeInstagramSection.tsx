import { ArrowUpRight } from 'lucide-react'
import type { InstagramFeedPost } from '@/lib/instagram/feed'
import type { InstagramCommunityContent, InstagramTile } from '@/types/editorial-home'
import EditorialNewsletterForm from '@/components/editorial/EditorialNewsletterForm'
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
  const followLabel = content.followLink.label || "Instagram'da takip edin"

  return (
    <section className="w-full border-t border-[var(--brand-color-outline)] bg-surface py-12 lg:py-16">
      <Container>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between lg:mb-10">
          <div className="min-w-0 space-y-2">
            <span className="block font-body-sm text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-accent-eyebrow">
              {content.eyebrow}
            </span>
            <h3 className="font-headline-lg text-[clamp(1.5rem,3.5vw,2.25rem)] leading-[1.2] text-on-surface">
              {content.title}
            </h3>
          </div>
          {tiles.length > 0 ? (
            <a
              href={followHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 font-body-sm text-[0.8125rem] text-primary transition-colors hover:text-accent"
            >
              <span>{followLabel}</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
          ) : null}
        </div>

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
                    <span className="font-body-sm text-[0.6875rem] uppercase tracking-[0.1em]">{tile.hoverLabel}</span>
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
        ) : (
          <a
            href={followHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border-b border-[var(--brand-color-outline)] pb-1 font-body-sm text-[0.8125rem] text-primary transition-colors hover:border-accent hover:text-accent"
          >
            <span>{followLabel}</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </a>
        )}

        <div className="mt-10 flex flex-col gap-6 rounded-brand-lg border border-[var(--brand-color-outline)] bg-[var(--brand-color-surface-card-base)] p-6 lg:mt-12 lg:flex-row lg:items-center lg:justify-between lg:p-8">
          <div className="min-w-0 max-w-xl flex-1 space-y-2">
            <span className="block font-body-sm text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-accent-eyebrow">
              {content.newsletter.eyebrow}
            </span>
            <h4 className="font-headline-sm text-headline-sm text-on-surface">{content.newsletter.title}</h4>
            <p className="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
              {content.newsletter.description}
            </p>
          </div>
          <div className="w-full shrink-0 lg:max-w-md">
            <EditorialNewsletterForm content={content.newsletter} />
          </div>
        </div>
      </Container>
    </section>
  )
}