import Image from 'next/image'
import Link from 'next/link'
import GoldyliumChrome from './GoldyliumChrome'
import GoldyliumHomeCollection from './GoldyliumHomeCollection'
import { getProducts } from '@/lib/products'
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from '@/lib/goldylium-catalog'
import {
  getProductFragranceFamily,
  perfumeDisplayName,
  perfumeHeroBlurb,
} from '@/lib/goldylium-perfume-meta'
import { getProductImage } from '@/types'
import Button from '@/components/brand-ui/Button'
import { goldyliumPhotoStyle } from '@/lib/goldylium-photo-tuning'
import { withGoldyliumBrandName } from '@/lib/brand/display-brand'
import './goldylium-home.css'

const HERO_SLUG = 'flame-petal-kadin-parfumu-50-ml'

export default async function GoldyliumHomePage() {
  const { products } = await getProducts({
    categorySubtreeRootSlug: GOLDYLIUM_CATALOG_ROOT_SLUG,
    isActive: true,
    inStockOnly: false,
    limit: 24,
    orderBy: 'newest',
  })

  const heroProduct =
    products.find((p) => p.slug === HERO_SLUG) ?? products[0]

  const heroImage = heroProduct ? getProductImage(heroProduct) : null
  const heroFamily = heroProduct ? getProductFragranceFamily(heroProduct) : 'Çiçeksi'
  const heroName = heroProduct ? perfumeDisplayName(heroProduct) : 'Flame Petal'

  return (
    <GoldyliumChrome>
      <section className="goldylium-hero">
        <article className="goldylium-hero__copy">
          <p className="goldylium-hero__eyebrow">
            ━━　 01　/　{heroFamily.toUpperCase()}
          </p>
          <h1 className="goldylium-hero__title">
            İlk nota tazelik,
            <br />
            <em>son iz sıcaklık.</em>
          </h1>
          <p className="goldylium-hero__lede">
            {heroProduct
              ? perfumeHeroBlurb(heroProduct)
              : 'Goldylium parfüm seçkisi.'}
          </p>
          {heroProduct ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
              <Button href={`/urun/${heroProduct.slug}`}>
                {heroName}&apos;ı keşfet →
              </Button>
              <Link
                href="/koleksiyon"
                style={{
                  textDecoration: 'underline',
                  textUnderlineOffset: '5px',
                  color: 'var(--brand-color-on-surface-muted)',
                }}
              >
                Tüm kokular
              </Link>
            </div>
          ) : null}
        </article>
        {heroProduct && heroImage ? (
          <div
            className="goldylium-hero__visual-wrap"
            data-hero-product={heroProduct.slug}
            style={goldyliumPhotoStyle(heroProduct.slug, 'square')}
          >
            <Link
              href={`/urun/${heroProduct.slug}`}
              className="goldylium-hero__visual block gl-photo-layout-square"
              aria-label={`${heroName} ürün sayfası`}
            >
              <Image src={heroImage} alt="" fill sizes="(max-width: 768px) 100vw, 54vw" priority />
            </Link>
            <p className="goldylium-hero__caption">
              <Link href={`/urun/${heroProduct.slug}`}>
                {heroName} · 50 ml ↗
              </Link>
            </p>
          </div>
        ) : (
          <div className="goldylium-hero__visual-wrap" aria-hidden />
        )}
      </section>
      <GoldyliumHomeCollection products={products.map(withGoldyliumBrandName)} />
    </GoldyliumChrome>
  )
}