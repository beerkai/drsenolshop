import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Container, SectionHeading } from '@/components/brand-ui'
import HomeProductCard from '@/components/home/HomeProductCard'
import { toHomeProductCardModel } from '@/lib/home-product-card-model'
import type { CatalogDiscountIndex } from '@/lib/catalog-discounts-types'
import type { ProductWithRelations } from '@/types'
import type { ReactNode } from 'react'

type Props = {
  id?: string
  eyebrow?: string
  title: ReactNode
  viewAllHref: string
  viewAllLabel: string
  products: ProductWithRelations[]
  catalogIndex?: CatalogDiscountIndex | null
  emptyMessage?: string
  /** Tanışma paketleri iki geniş kart; diğer ızgaralar dört kolon. */
  columns?: 2 | 4
}

export default function HomeProductGridSection({
  id,
  eyebrow,
  title,
  viewAllHref,
  viewAllLabel,
  products,
  catalogIndex = null,
  emptyMessage,
  columns = 4,
}: Props) {
  const cards = products
    .map((product, index) => toHomeProductCardModel(product, index, catalogIndex))
    .filter((card): card is NonNullable<typeof card> => card !== null)

  return (
    <section id={id} className="w-full border-b border-[var(--brand-color-outline)] bg-surface py-12 lg:py-16">
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          action={
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1.5 font-headline-sm text-headline-sm text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-primary)]"
            >
              {viewAllLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
          className="mb-8 lg:mb-10"
        />

        {cards.length === 0 ? (
          <p className="font-body-md text-body-md text-on-surface-variant">
            {emptyMessage ?? 'Bu bölüm için listelenecek ürün bulunamadı.'}
          </p>
        ) : (
          <div
            className={`grid grid-cols-2 gap-4 sm:gap-6 lg:gap-8 ${
              columns === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-4'
            }`}
          >
            {cards.map((card) => (
              <HomeProductCard key={card.slug} {...card} />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}