import GoldyliumChrome from './GoldyliumChrome'
import GoldyliumProductDetail from './GoldyliumProductDetail'
import type { ProductWithRelations } from '@/types'
import { productDescriptionParagraphs } from '@/lib/product-description'
import { getProductDescription } from '@/types'
import { productLd, toJsonLdScript } from '@/lib/jsonld'
import { withGoldyliumBrandName } from '@/lib/brand/display-brand'

export default function GoldyliumProductPage({ product }: { product: ProductWithRelations }) {
  const shown = withGoldyliumBrandName(product)
  const description = getProductDescription(shown)
  const paragraphs = productDescriptionParagraphs(description).slice(0, 4)

  return (
    <GoldyliumChrome>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(productLd(shown)) }}
      />
      <GoldyliumProductDetail product={shown} />
      {paragraphs.length > 0 ? (
        <div className="goldylium-static" style={{ paddingTop: 0 }}>
          <h2 style={{ fontFamily: 'var(--brand-font-display)', fontSize: '1.5rem', marginBottom: '1rem' }}>
            Koku notaları
          </h2>
          {paragraphs.map((p) => (
            <p key={p.slice(0, 40)} style={{ marginBottom: '0.75rem' }}>
              {p}
            </p>
          ))}
        </div>
      ) : null}
    </GoldyliumChrome>
  )
}