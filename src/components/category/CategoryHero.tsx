// ═══════════════════════════════════════════════════════════════
// Kategori başlığı — metin + isteğe bağlı banner (1600×500)
// ═══════════════════════════════════════════════════════════════

import ResponsiveBanner from '@/components/editorial/ResponsiveBanner'
import { collectionHeroEyebrow } from '@/lib/saitabat-provenance'
import { getCategoryBannerAsset } from '@/lib/seasonal-banners'

interface CategoryHeroProps {
  title: string
  titleAccent?: string
  titleAccentLang?: 'tr' | 'en'
  titleLang?: 'tr' | 'en'
  description?: string
  totalProducts: number
  eyebrow?: string
  statusNote?: string
  /** DB kategori slug — banner eşlemesi için */
  categorySlug?: string
}

export default function CategoryHero({
  title,
  titleAccent,
  titleAccentLang,
  titleLang,
  description,
  totalProducts,
  eyebrow = collectionHeroEyebrow(),
  statusNote,
  categorySlug,
}: CategoryHeroProps) {
  const banner = getCategoryBannerAsset(categorySlug)

  return (
    <section className="w-full bg-surface">
      {banner ? (
        <div className="relative w-full overflow-hidden bg-charcoal-pure">
          <div className="relative aspect-[16/5] max-h-[min(50vh,420px)] w-full md:max-h-none">
            <ResponsiveBanner
              desktop={banner}
              priority
              objectPosition="right center"
              className="absolute inset-0 block h-full w-full"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/55 to-transparent md:from-charcoal-pure/88 md:via-charcoal-pure/45"
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-pure/50 via-transparent to-transparent md:hidden" aria-hidden />
          </div>
          <CategoryHeroCopy
            title={title}
            titleAccent={titleAccent}
            titleAccentLang={titleAccentLang}
            titleLang={titleLang}
            description={description}
            totalProducts={totalProducts}
            eyebrow={eyebrow}
            statusNote={statusNote}
            onBanner
          />
        </div>
      ) : (
        <CategoryHeroCopy
          title={title}
          titleAccent={titleAccent}
          titleAccentLang={titleAccentLang}
          titleLang={titleLang}
          description={description}
          totalProducts={totalProducts}
          eyebrow={eyebrow}
          statusNote={statusNote}
          onBanner={false}
        />
      )}
    </section>
  )
}

function CategoryHeroCopy({
  title,
  titleAccent,
  titleAccentLang,
  titleLang,
  description,
  totalProducts,
  eyebrow,
  statusNote,
  onBanner,
}: {
  title: string
  titleAccent?: string
  titleAccentLang?: 'tr' | 'en'
  titleLang?: 'tr' | 'en'
  description?: string
  totalProducts: number
  eyebrow: string
  statusNote?: string
  onBanner: boolean
}) {
  const wrapClass = onBanner
    ? 'relative z-10 -mt-[clamp(7rem,28vw,11rem)] pb-space-lg pt-0 md:absolute md:inset-0 md:mt-0 md:flex md:items-end md:pb-space-xl md:pt-space-lg'
    : 'pb-space-lg pt-space-lg'

  const textOnDark = onBanner

  return (
    <div className={wrapClass}>
      <div className="ed-section-inner w-full">
        <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
          <div className="ed-min-w-0 flex max-w-2xl flex-col gap-space-sm">
            <div className="flex items-center gap-2">
              <span aria-hidden className="inline-block h-1.5 w-1.5 shrink-0 bg-honey-amber" />
              <p
                className={`font-editorial-caption text-editorial-caption uppercase tracking-[0.2em] ${
                  textOnDark ? 'text-surface-container-highest' : 'text-on-surface-variant'
                }`}
              >
                {eyebrow}
              </p>
            </div>

            <h1
              lang={titleLang}
              className={`font-headline-lg text-headline-lg font-light tracking-[-0.02em] ${
                textOnDark ? 'text-surface-container-lowest' : 'text-on-surface'
              }`}
            >
              {title}
              {titleAccent ? (
                <>
                  {' '}
                  <span lang={titleAccentLang} className={textOnDark ? 'text-honey-amber' : 'text-secondary'}>
                    {titleAccent}
                  </span>
                </>
              ) : null}
            </h1>

            {description ? (
              <p
                className={`max-w-2xl font-body-md text-body-md font-light ${
                  textOnDark ? 'text-surface-dim' : 'text-on-surface-variant'
                }`}
              >
                {description}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-space-md self-start md:self-end">
            <span
              className={`font-label-spec text-label-spec uppercase ${
                textOnDark ? 'text-surface-dim' : 'text-on-surface-variant'
              }`}
            >
              {totalProducts} Ürün
            </span>
            {statusNote ? (
              <span
                className={`hidden items-center gap-2 font-label-spec text-label-spec md:inline-flex ${
                  textOnDark ? 'text-surface-dim' : 'text-on-surface-variant'
                }`}
              >
                <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-honey-amber" />
                {statusNote}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}