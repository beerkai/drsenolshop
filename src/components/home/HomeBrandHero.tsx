import Image from 'next/image'
import { preload } from 'react-dom'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Container } from '@/components/brand-ui'
import type { HomeBrandCopy } from '@/lib/home-brand-copy'

const HERO_IMAGE_SRC = '/thumbs/kestane-bali/355/0.webp'
const FEATURED_PRODUCT_HREF = '/urun/kestane-bali'

type Props = {
  copy: HomeBrandCopy['hero']
}

export default function HomeBrandHero({ copy }: Props) {
  preload(HERO_IMAGE_SRC, { as: 'image', fetchPriority: 'high' })

  return (
    <section className="w-full bg-surface" aria-labelledby="home-hero-title">
      <Container className="pb-10 pt-6 lg:pb-16 lg:pt-10">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="order-2 flex flex-col justify-center gap-5 rounded-brand-lg bg-surface-hero-panel px-6 py-8 lg:order-1 lg:gap-6 lg:px-10 lg:py-12">
            <p className="font-nav-caps text-editorial-caption uppercase tracking-[var(--brand-text-xs--letter-spacing)] text-accent-eyebrow">
              {copy.eyebrow}
            </p>
            <h1
              id="home-hero-title"
              className="font-headline-lg text-[clamp(2.25rem,6vw,3.375rem)] leading-[1.12] text-on-surface"
            >
              {copy.titleLead}{' '}
              <span className="text-accent italic">{copy.titleAccent}</span>
            </h1>
            <p className="max-w-md font-body-md text-body-md text-on-surface-variant">{copy.subtitle}</p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/kategori/bal"
                className="radius-brand-pill inline-flex items-center justify-center gap-2 bg-primary px-6 py-3.5 font-headline-sm text-headline-sm text-on-primary transition-[background-color] duration-[var(--brand-duration-normal)] hover:bg-[var(--brand-color-primary-hover)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-color-accent)]"
              >
                {copy.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/hikaye" className="font-headline-sm text-headline-sm text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-primary)]">
                {copy.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="order-1 relative lg:order-2">
            <div className="relative aspect-[4/5] w-full overflow-hidden radius-brand-lg bg-surface-container-low sm:aspect-[5/6] lg:aspect-[4/5]">
              <Image
                src={HERO_IMAGE_SRC}
                alt={copy.featuredTag}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <Link
                href={FEATURED_PRODUCT_HREF}
                className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-primary/90 px-3 py-1.5 font-body-sm text-[0.8125rem] text-on-primary backdrop-blur-sm"
              >
                <span>{copy.featuredTag}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}