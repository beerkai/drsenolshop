import Image from 'next/image'
import GoldyliumChrome from './GoldyliumChrome'
import { goldyliumPhotoStyle } from '@/lib/goldylium-photo-tuning'
import { GOLDYLIUM_PERFUME_PRODUCT_SLUGS } from '@/lib/goldylium-storefront-exit'
import './goldylium-home.css'

const HERO = 'flame-petal-kadin-parfumu-50-ml'

/** Yerel vitrin CSS doğrulama (dev, goldylium önizleme) */
export default function GoldyliumFramingPreview() {
  return (
    <GoldyliumChrome>
      <section className="goldylium-hero">
        <article className="goldylium-hero__copy">
          <p className="goldylium-hero__eyebrow">━━　ÖNİZLEME</p>
          <h1 className="goldylium-hero__title">Şişe çerçeveleme</h1>
        </article>
        <div
          className="goldylium-hero__visual-wrap"
          data-testid="hero-framing"
          style={goldyliumPhotoStyle(HERO, 'square')}
        >
          <div className="goldylium-hero__visual block gl-photo-layout-square">
            <Image
              src={`/thumbs/${HERO}/0.webp`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 54vw"
              priority
            />
          </div>
          <p className="goldylium-hero__caption">
            <span>Flame Petal · 50 ml</span>
          </p>
        </div>
      </section>

      <section style={{ padding: '2rem 1.5rem', maxWidth: '36rem', margin: '0 auto' }}>
        <div
          className="goldylium-product__media gl-photo-layout-square"
          data-testid="product-framing"
          style={goldyliumPhotoStyle(HERO, 'square')}
        >
          <Image
            src={`/thumbs/${HERO}/0.webp`}
            alt=""
            fill
            sizes="480px"
            className="goldylium-product__media-img"
          />
        </div>
      </section>

      <section className="goldylium-collection" data-testid="card45-framing">
        <div className="goldylium-grid">
          {GOLDYLIUM_PERFUME_PRODUCT_SLUGS.map((slug) => (
            <article
              key={slug}
              className="gl-photo-layout-card45"
              data-testid={`card-framing-${slug}`}
              data-perfume-slug={slug}
              style={goldyliumPhotoStyle(slug, 'card45')}
            >
              <div className={`relative overflow-hidden radius-brand-lg surface-card-sand aspect-[4/5]`}>
                <Image src={`/thumbs/${slug}/0.webp`} alt="" fill sizes="280px" />
              </div>
              <p style={{ fontSize: '11px', marginTop: '4px', color: '#305579' }}>{slug}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="goldylium-collection" data-testid="card34-framing">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GOLDYLIUM_PERFUME_PRODUCT_SLUGS.map((slug) => (
            <div
              key={slug}
              className="gl-photo-layout-card34"
              data-testid={`card34-framing-${slug}`}
              data-perfume-slug={slug}
              style={goldyliumPhotoStyle(slug, 'card34')}
            >
              <article>
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <Image src={`/thumbs/${slug}/0.webp`} alt="" fill sizes="280px" />
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>
    </GoldyliumChrome>
  )
}