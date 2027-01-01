import { Link } from '@/i18n/navigation'
import { isLikelyEnglish } from '@/lib/text-lang'
import type { Category } from '@/types'

type CategoryWithCount = Category & {
  product_count?: number
  children?: Array<Category & { product_count?: number }>
}

interface CatalogFilterPanelProps {
  categories: CategoryWithCount[]
  activeCategorySlug: string | null
  totalProducts: number
  allHref?: string
  allSelected?: boolean
}

export default function CatalogFilterPanel({
  categories,
  activeCategorySlug,
  totalProducts,
  allHref = '/koleksiyon',
  allSelected = false,
}: CatalogFilterPanelProps) {
  const chip =
    'inline-block whitespace-nowrap rounded-full px-3 py-1.5 font-body-sm text-body-sm transition-colors'

  return (
    <div className="flex flex-col gap-space-md">
      <div>
        <p className="mb-space-sm font-body-sm text-body-sm font-medium text-on-surface">Ürün grubu</p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={allHref}
            className={`${chip} ${activeCategorySlug === null || allSelected ? 'bg-primary text-on-primary' : 'border border-hairline-light bg-surface-container text-on-surface-variant hover:text-on-surface'}`}
          >
            Tümü ({totalProducts})
          </Link>
        </div>
      </div>

      {categories.map((parent) => {
        const childActive = (parent.children ?? []).some((ch) => ch.slug === activeCategorySlug)
        const parentActive = activeCategorySlug === parent.slug || childActive
        return (
          <div key={parent.id}>
            <p className="mb-2 font-body-sm text-body-sm font-medium text-on-surface">{parent.name}</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/kategori/${parent.slug}`}
                className={`${chip} ${activeCategorySlug === parent.slug ? 'bg-primary text-on-primary' : parentActive ? 'border border-primary bg-surface-container-low text-on-surface' : 'border border-hairline-light bg-surface-container text-on-surface-variant hover:text-on-surface'}`}
              >
                Tüm{' '}
                <span lang={isLikelyEnglish(parent.name) ? 'en' : 'tr'}>{parent.name}</span>
                {typeof parent.product_count === 'number' ? ` (${parent.product_count})` : ''}
              </Link>
              {(parent.children ?? []).map((ch) => {
                const active = activeCategorySlug === ch.slug
                return (
                  <Link
                    key={ch.slug}
                    href={`/kategori/${ch.slug}`}
                    className={`${chip} ${active ? 'bg-primary text-on-primary' : 'border border-hairline-light bg-surface-container text-on-surface-variant hover:text-on-surface'}`}
                  >
                    {ch.name}
                    {typeof ch.product_count === 'number' ? ` (${ch.product_count})` : ''}
                  </Link>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}