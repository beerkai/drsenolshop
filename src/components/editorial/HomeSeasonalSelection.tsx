// Yılbaşı seçkisi — katalogdaki gerçek ürünler. Uydurma set, stok veya yorum yok.

import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import ProductCard from '@/components/ProductCard'
import { isSeasonalThemeActive } from '@/lib/campaign'
import { getSeckiExcludeSlugs } from '@/lib/seasonal-config'
import { isIntroPackageSlug } from '@/lib/intro-packages'
import { getSeckiSectionBanner } from '@/lib/seasonal-banners'
import { getProducts } from '@/lib/products'
import { isSupabaseConfigured } from '@/lib/supabase'

export default async function HomeSeasonalSelection() {
  if (!isSeasonalThemeActive()) return null

  const exclude = new Set(getSeckiExcludeSlugs())
  const gift = getSeckiSectionBanner()

  let products: Awaited<ReturnType<typeof getProducts>>['products'] = []
  if (isSupabaseConfigured()) {
    const { products: raw } = await getProducts({
      isActive: true,
      inStockOnly: true,
      limit: 16,
      orderBy: 'newest',
    })
    products = raw
      .filter((p) => !exclude.has(p.slug.trim().toLowerCase()) && !isIntroPackageSlug(p.slug))
      .slice(0, 4)
  }

  return (
    <section className="ed-seasonal w-full border-b border-hairline-light bg-surface ed-section-y">
      <style>{`
        .ed-seasonal-layout {
          display: grid;
          gap: clamp(1.5rem, 4vw, 2.5rem);
        }
        @media (min-width: 1024px) {
          .ed-seasonal-layout {
            grid-template-columns: minmax(220px, 340px) 1fr;
            align-items: start;
          }
        }
      `}</style>
      <div className="ed-section-inner ed-seasonal-layout">
        <div className="relative aspect-[4/3] w-full overflow-hidden border border-hairline-light bg-surface-container-low">
          <Image
            src={gift.src}
            alt={gift.alt}
            width={gift.width}
            height={gift.height}
            sizes="(max-width: 1023px) 100vw, 340px"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-pure/25 to-transparent"
            aria-hidden
          />
        </div>

        <div className="ed-min-w-0">
          <div className="ed-section-head mb-space-lg">
            <div className="ed-stack ed-min-w-0">
              <span className="ed-seasonal-eyebrow block font-nav-caps text-nav-caps uppercase tracking-[0.16em]">
                <svg className="ed-seasonal-mark" viewBox="0 0 24 24" aria-hidden>
                  <path
                    d="M12 3v18M12 8l-3-3M12 8l3-3M5 19c6-1 8-6 9-11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx="16.5" cy="6" r="1.3" fill="#8c3a3a" stroke="none" />
                </svg>
                Yeni Yıl Seçkisi
              </span>
              <h2 className="font-headline-lg text-headline-lg font-light leading-[1.2] text-on-surface">
                Sofraya ve hediyeye
              </h2>
            </div>
            <div className="flex flex-col items-start gap-space-sm md:items-end">
              <p className="ed-min-w-0 max-w-sm font-body-sm text-body-sm leading-relaxed text-on-surface-variant md:text-right">
                Koleksiyondaki ballar, karışımlar ve setler.
              </p>
              <Link
                href="/koleksiyon"
                className="shrink-0 font-nav-caps text-nav-caps uppercase tracking-widest text-on-surface-variant transition-colors hover:text-on-surface"
              >
                Koleksiyonu gör →
              </Link>
            </div>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-2 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}