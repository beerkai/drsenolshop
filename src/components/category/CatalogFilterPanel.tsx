import { Link } from '@/i18n/navigation'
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
    'inline-block whitespace-nowrap rounded-full px-3 py-1 font-nav-caps text-[10px] uppercase tracking-[0.12em] transition-colors'

  return (
    <div className="flex flex-col gap-space-md">
      <div>
        <p className="mb-space-sm font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface">
          Ürün grubu
        </p>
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
                Tüm {parent.name}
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

      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Stok ve sıralama için şeritteki <strong className="font-normal text-on-surface">Filtre</strong> ve{' '}
        <strong className="font-normal text-on-surface">Sırala</strong> kontrollerini kullanın.
      </p>
    </div>
  )
}