'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import type { ProductWithRelations } from '@/types'
import {
  findDefaultVariant,
  formatPrice,
  getProductImage,
  getProductImagesForVariant,
  getVariantPrice,
  getVariantStock,
  getVariantDisplayLabel,
  getVariantLabel,
} from '@/types'
import { Shield, Truck } from 'lucide-react'
import { useCart } from '@/lib/cart-context'
import { getProductFragranceFamily, perfumeDisplayName } from '@/lib/goldylium-perfume-meta'
import Button from '@/components/brand-ui/Button'
import QuantityStepper from '@/components/brand-ui/QuantityStepper'
import TrustStrip from '@/components/brand-ui/TrustStrip'
import { goldyliumPhotoStyle } from '@/lib/goldylium-photo-tuning'
import './goldylium-product.css'

export default function GoldyliumProductDetail({ product }: { product: ProductWithRelations }) {
  const { dispatch, openCart } = useCart()
  const variants = useMemo(
    () => (product.variants ?? []).filter((v) => v.is_active !== false),
    [product.variants],
  )
  const [variantId, setVariantId] = useState(() => findDefaultVariant(variants)?.id ?? variants[0]?.id)
  const [qty, setQty] = useState(1)

  const variant = variants.find((v) => v.id === variantId) ?? variants[0]
  const images = variant ? getProductImagesForVariant(product, variant) : [getProductImage(product)]
  const quote = variant ? getVariantPrice(variant, Date.now(), product.slug) : null
  const price = quote?.current ?? 0
  const inStock = variant ? getVariantStock(variant) > 0 : false
  const family = getProductFragranceFamily(product)
  const displayName = perfumeDisplayName(product)

  const add = () => {
    if (!variant || !inStock) return
    dispatch({
      type: 'ADD',
      quantity: qty,
      item: {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        slug: product.slug,
        image: getProductImage(product),
        price,
        listPrice: quote && quote.original != null && quote.original > quote.current ? quote.original : undefined,
        variantLabel: getVariantLabel(variant),
      },
    })
    openCart()
  }

  return (
    <div className="goldylium-product">
      <div
        className="goldylium-product__media gl-photo-layout-square"
        data-perfume-slug={product.slug}
        style={goldyliumPhotoStyle(product.slug, 'square')}
      >
        <Image
          src={images[0] ?? getProductImage(product) ?? '/thumbs/flame-petal-kadin-parfumu-50-ml/0.webp'}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 480px"
          className="goldylium-product__media-img"
          priority
        />
      </div>
      <div className="goldylium-product__panel">
        <p className="goldylium-product__crumb">
          <Link href="/koleksiyon">Parfümler</Link>
          <span aria-hidden> / </span>
          {family}
        </p>
        <h1 className="goldylium-product__title">{displayName}</h1>
        <p className="goldylium-product__meta" lang="en">
          Eau de Parfum · 50 ml
        </p>
        <p className="goldylium-product__price">
          {quote && quote.original != null && quote.original > quote.current ? (
            <span className="goldylium-price-compare">{formatPrice(quote.original)}</span>
          ) : null}
          <span>{formatPrice(price)}</span>
          {quote && quote.discount > 0 ? (
            <span className="goldylium-price-off">%{quote.discount}</span>
          ) : null}
        </p>
        {variants.length > 1 ? (
          <div className="goldylium-product__variants" role="group" aria-label="Varyant">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={variant?.id === v.id}
                onClick={() => setVariantId(v.id)}
              >
                {getVariantDisplayLabel(v)}
              </button>
            ))}
          </div>
        ) : null}
        <div className="goldylium-product__qty">
          <QuantityStepper value={qty} min={1} max={6} onChange={setQty} />
        </div>
        <Button type="button" disabled={!inStock} onClick={add}>
          {inStock ? 'Sepete ekle' : 'Stokta yok'}
        </Button>
        <TrustStrip
          items={[
            { id: 'ship', icon: <Truck />, label: 'Kargo ile teslimat' },
            { id: 'pay', icon: <Shield />, label: 'Güvenli ödeme' },
          ]}
        />
      </div>
    </div>
  )
}