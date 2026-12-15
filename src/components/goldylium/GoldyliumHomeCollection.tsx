'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import type { ProductWithRelations } from '@/types'
import {
  formatPrice,
  getProductImage,
  getVariantPrice,
  findDefaultVariant,
  getVariantLabel,
} from '@/types'
import {
  getProductFragranceFamily,
  GOLDYLIUM_FRAGRANCE_FAMILIES,
  perfumeDisplayName,
  type GoldyliumFragranceFamily,
} from '@/lib/goldylium-perfume-meta'
import BrandProductCard from '@/components/brand-ui/ProductCard'
import { goldyliumPhotoStyle } from '@/lib/goldylium-photo-tuning'
import { useCart } from '@/lib/cart-context'
import './goldylium-home.css'

function cardTone(i: number): 'sage' | 'lavender' | 'sand' | 'honey' {
  const tones = ['sage', 'lavender', 'sand', 'honey'] as const
  return tones[i % tones.length]
}

export default function GoldyliumHomeCollection({ products }: { products: ProductWithRelations[] }) {
  const [family, setFamily] = useState<GoldyliumFragranceFamily>('Tümü')
  const { dispatch, openCart } = useCart()

  const filtered = useMemo(() => {
    if (family === 'Tümü') return products
    return products.filter((p) => getProductFragranceFamily(p) === family)
  }, [family, products])

  const addToCart = (product: ProductWithRelations) => {
    const variants = product.variants ?? []
    const variant = findDefaultVariant(variants) ?? variants[0]
    if (!variant) return
    const quote = getVariantPrice(variant, Date.now(), product.slug)
    dispatch({
      type: 'ADD',
      quantity: 1,
      item: {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        image: getProductImage(product),
        price: quote.current,
        listPrice: quote.original != null && quote.original > quote.current ? quote.original : undefined,
        variantLabel: getVariantLabel(variant),
      },
    })
    openCart()
  }

  return (
    <section id="parfum-secimi" className="goldylium-collection" aria-labelledby="goldylium-collection-title">
      <p className="goldylium-collection__eyebrow">PARFÜM SEÇKİSİ</p>
      <h2 id="goldylium-collection-title" className="goldylium-collection__title">
        Hangi koku <em style={{ fontStyle: 'italic', color: '#866630' }}>size göre?</em>
      </h2>
      <div className="goldylium-filters" role="group" aria-label="Koku ailesi filtresi">
        {GOLDYLIUM_FRAGRANCE_FAMILIES.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={family === f}
            onClick={() => setFamily(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="goldylium-grid">
        {filtered.map((product, i) => {
          const variants = product.variants ?? []
          const variant = findDefaultVariant(variants) ?? variants[0]
          const quote = variant ? getVariantPrice(variant, Date.now(), product.slug) : null
          const price = quote?.current ?? 0
          const img = getProductImage(product) ?? '/thumbs/flame-petal-kadin-parfumu-50-ml/0.webp'
          const familyLabel = getProductFragranceFamily(product)
          const slug = product.slug
          return (
            <article
              key={product.id}
              className="gl-photo-layout-card45"
              data-perfume-slug={slug}
              style={goldyliumPhotoStyle(slug, 'card45')}
            >
              <BrandProductCard
                name={perfumeDisplayName(product)}
                tasteNote={familyLabel}
                sizeLabel="50 ml"
                price={formatPrice(price)}
                compareAtPrice={
                  quote && quote.original != null && quote.original > quote.current
                    ? formatPrice(quote.original)
                    : undefined
                }
                discountLabel={quote && quote.discount > 0 ? `%${quote.discount}` : undefined}
                imageSrc={img}
                imageAlt={product.name}
                tone={cardTone(i)}
                onAdd={() => addToCart(product)}
              />
              <Link
                href={`/urun/${slug}`}
                style={{
                  display: 'inline-block',
                  marginTop: '0.35rem',
                  fontSize: 'var(--brand-text-sm)',
                  color: 'var(--brand-color-on-surface-muted)',
                  textDecoration: 'underline',
                  textUnderlineOffset: '4px',
                }}
              >
                {perfumeDisplayName(product)} — İncele
              </Link>
            </article>
          )
        })}
      </div>
    </section>
  )
}