'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import { useWishlist } from '@/lib/wishlist-context'
import type { ProductWithRelations } from '@/types'
import { getImageUrl } from '@/lib/images'
import { formatPrice, getProductImage, getProductStartingPrice, isProductInStock } from '@/types'

export default function FavorilerClient() {
  const catalogPricingOpts = useCatalogPricingOpts()
  const { items, dispatch } = useWishlist()
  const [products, setProducts] = useState<Map<string, ProductWithRelations>>(new Map())
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    if (items.length === 0) {
      setProducts(new Map())
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const res = await fetch('/api/products/by-ids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: items.map((i) => i.productId) }),
        })
        if (!res.ok) throw new Error('fetch failed')
        const data = await res.json()
        if (cancelled) return
        const map = new Map<string, ProductWithRelations>()
        for (const p of (data.products ?? []) as ProductWithRelations[]) {
          map.set(p.id, p)
        }
        setProducts(map)
      } catch {
        /* localStorage yedek */
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [mounted, items])

  if (!mounted) {
    return (
      <div className="px-margin mx-auto max-w-[1200px] pb-24 pt-16">
        <div className="h-[60vh]" />
      </div>
    )
  }

  const isEmpty = items.length === 0

  return (
    <div className="px-margin mx-auto max-w-[1200px] pb-[clamp(60px,10vw,96px)] pt-[clamp(48px,8vw,80px)]">
      <div className="mb-[clamp(32px,6vw,56px)] text-center">
        <p className="mb-5 font-nav-caps text-nav-caps uppercase tracking-[0.2em] text-honey-amber-text">
          Favorilerim
        </p>
        <div className="mx-auto mb-8 h-px w-[60px] bg-primary" />
        <h1 className="font-headline-lg text-headline-lg font-medium tracking-[-0.015em] text-on-surface">
          {isEmpty ? (
            <>
              Henüz{' '}
              <span className="font-light italic text-on-surface-variant">favori yok.</span>
            </>
          ) : (
            <>
              {items.length}{' '}
              <span className="font-light italic text-on-surface-variant">
                {items.length === 1 ? 'favori ürün.' : 'favori ürün.'}
              </span>
            </>
          )}
        </h1>
        {!isEmpty ? (
          <p className="mx-auto mt-5 max-w-[440px] font-body-md text-body-md leading-relaxed text-on-surface-variant">
            Beğendiğin ürünler bu tarayıcıda kayıtlı. Hesap oluşturmadan da çalışır.
          </p>
        ) : null}
      </div>

      {isEmpty ? (
        <div className="px-6 py-12 text-center">
          <p className="mx-auto mb-8 max-w-[420px] font-body-md text-body-md leading-relaxed text-on-surface-variant">
            Ürün kartlarındaki <span className="text-honey-amber">♡</span> ikonuna tıklayarak ürünleri
            favorilere ekleyebilirsin.
            <br />
            Daha sonra buradan kolayca dönersin.
          </p>
          <Link
            href="/koleksiyon"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-brand-pill bg-primary px-8 py-4 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary no-underline"
          >
            Koleksiyonu Keşfet →
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 font-body-sm text-body-sm text-on-surface-variant">
              {items.length} ürün · tarayıcında saklanır
            </p>
            <button
              type="button"
              onClick={() => {
                if (confirm('Tüm favoriler temizlensin mi?')) dispatch({ type: 'CLEAR' })
              }}
              className="rounded-brand-pill border border-outline bg-transparent px-3.5 py-2 font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant"
            >
              Temizle
            </button>
          </div>

          <div className="favoriler-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
            <style>{`
              @media (max-width: 400px) {
                .favoriler-grid { grid-template-columns: 1fr !important; }
              }
            `}</style>
            {items.map((item) => {
              const product = products.get(item.productId) ?? null
              const inStock = product ? isProductInStock(product) : true
              const priceData = product
                ? getProductStartingPrice(product, Date.now(), {
                    ...catalogPricingOpts,
                    productId: product.id,
                    categoryId: product.category_id,
                  })
                : null
              const removed = !product && !loading
              return (
                <FavCard
                  key={item.productId}
                  slug={item.slug}
                  name={product?.name ?? item.name}
                  image={product ? getProductImage(product) ?? item.image : item.image}
                  category={product?.category?.name ?? null}
                  priceText={priceData ? formatPrice(priceData.current) : null}
                  originalPriceText={priceData?.original ? formatPrice(priceData.original) : null}
                  inStock={inStock}
                  loading={loading}
                  removed={removed}
                  onRemove={() => dispatch({ type: 'REMOVE', productId: item.productId })}
                />
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function FavCard({
  slug,
  name,
  image,
  category,
  priceText,
  originalPriceText,
  inStock,
  loading,
  removed,
  onRemove,
}: {
  slug: string
  name: string
  image: string | null
  category: string | null
  priceText: string | null
  originalPriceText: string | null
  inStock: boolean
  loading: boolean
  removed: boolean
  onRemove: () => void
}) {
  return (
    <div className="surface-card-honey relative overflow-hidden radius-brand-lg border border-outline">
      <button
        type="button"
        onClick={onRemove}
        aria-label="Favorilerden çıkar"
        className="absolute right-3 top-3 z-[3] inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline bg-primary/80 text-honey-amber backdrop-blur-sm"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>

      <Link
        href={`/urun/${slug}`}
        className={`flex flex-col text-inherit no-underline ${removed ? 'opacity-50' : ''}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-container-low">
          {image ? (
            <Image
              src={getImageUrl(image)}
              alt={name}
              fill
              sizes="(max-width: 400px) 100vw, (max-width: 1024px) 50vw, 380px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="m-0 font-headline-sm text-headline-sm italic text-on-surface-variant">{name}</p>
            </div>
          )}
          {removed ? (
            <div className="absolute inset-0 flex items-center justify-center bg-primary/70">
              <span className="font-nav-caps text-[10px] uppercase tracking-[0.18em] text-on-primary">
                Bulunamadı
              </span>
            </div>
          ) : null}
          {!removed && !inStock ? (
            <span className="absolute left-3.5 top-3.5 rounded-brand-lg border border-outline bg-primary/90 px-2 py-1 font-nav-caps text-[9px] uppercase tracking-[0.16em] text-on-primary">
              Stokta Yok
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5 p-5 pb-[18px]">
          {category ? (
            <p className="m-0 font-nav-caps text-[10px] uppercase tracking-[0.18em] text-on-surface-variant">{category}</p>
          ) : null}
          <h3 className="line-clamp-2 font-headline-md text-headline-md font-medium leading-snug tracking-[-0.005em] text-on-surface">
            {name}
          </h3>
          {loading ? (
            <p className="font-body-sm text-body-sm text-on-surface-variant">Yükleniyor…</p>
          ) : priceText ? (
            <div className="mt-1 flex items-baseline gap-2.5">
              <span
                className={`ed-price font-headline-md text-headline-md font-medium ${inStock ? 'text-on-surface' : 'text-on-surface-variant'}`}
              >
                {priceText}
              </span>
              {originalPriceText ? (
                <span className="ed-price-compare font-body-sm text-body-sm line-through">{originalPriceText}</span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Link>
    </div>
  )
}