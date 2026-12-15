import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Container } from '@/components/brand-ui'
import { GOLDYLIUM_EXIT_REDIRECT_PATH } from '@/lib/goldylium-storefront-exit'
import type { HomeBrandCopy } from '@/lib/home-brand-copy'

const GOLDYLIUM_IMAGE_SRC = '/thumbs/layali-zahra-kadin-parfumu-50-ml/0.webp'

type Props = {
  copy: HomeBrandCopy['goldylium']
}

function resolveGoldyliumHref(): { href: string; external: boolean } {
  const raw = GOLDYLIUM_EXIT_REDIRECT_PATH.trim()
  if (/^https?:\/\//i.test(raw)) {
    return { href: raw, external: true }
  }
  return { href: raw, external: false }
}

export default function HomeGoldyliumBridgeSection({ copy }: Props) {
  const { href, external } = resolveGoldyliumHref()

  const linkClass =
    'inline-flex items-center gap-1.5 font-headline-sm text-headline-sm text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-primary)]'

  return (
    <section className="w-full border-b border-[var(--brand-color-outline)] bg-surface-container-low py-12 lg:py-14">
      <Container>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="relative aspect-[5/4] w-full overflow-hidden radius-brand-lg bg-surface-container lg:col-span-5">
            <Image
              src={GOLDYLIUM_IMAGE_SRC}
              alt={copy.title}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain p-8"
            />
          </div>
          <div className="flex flex-col gap-3 lg:col-span-7 lg:pl-4">
            <p
              className="font-nav-caps text-editorial-caption uppercase tracking-[var(--brand-text-xs--letter-spacing)] text-accent-eyebrow"
              lang="en"
            >
              {copy.eyebrow}
            </p>
            <h2 className="font-headline-lg text-headline-lg text-on-surface" lang="en">
              {copy.title}
            </h2>
            <p className="max-w-xl font-body-md text-body-md text-on-surface-variant">{copy.body}</p>
            {external ? (
              <a href={href} className={linkClass} target="_blank" rel="noopener noreferrer">
                {copy.linkLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : (
              <Link href={href} className={linkClass}>
                {copy.linkLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}