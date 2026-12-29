'use client'

// ═══════════════════════════════════════════════════════════════
// Arama overlay — PDF vitrin (yumuşak panel, butik tipografi)
// Veri sözleşmesi: GET /api/products?q=…&limit=8
// ═══════════════════════════════════════════════════════════════

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Link, useRouter } from '@/i18n/navigation'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import type { ProductWithRelations } from '@/types'
import ProductPriceRow from '@/components/product/ProductPriceRow'
import { getProductImage, getProductStartingPrice } from '@/types'

interface Props {
  open: boolean
  onClose: () => void
  placeholder?: string
  emptyHint?: string
}

export default function EditorialSearchOverlay({
  open,
  onClose,
  placeholder = 'Hasat, flora veya ürün ara…',
  emptyHint = 'Aramak için en az 2 karakter yazın.',
}: Props) {
  const catalogPricingOpts = useCatalogPricingOpts()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ProductWithRelations[]>([])
  const [loading, setLoading] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const fetchSeq = useRef(0)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setResults([])
    setActiveIdx(0)
    const t = setTimeout(() => inputRef.current?.focus(), 30)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    const seq = ++fetchSeq.current
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=8`)
        const data = await res.json()
        if (seq !== fetchSeq.current) return
        setResults(Array.isArray(data?.products) ? data.products : [])
        setActiveIdx(0)
      } catch {
        if (seq === fetchSeq.current) setResults([])
      } finally {
        if (seq === fetchSeq.current) setLoading(false)
      }
    }, 220)

    return () => {
      clearTimeout(timer)
    }
  }, [query])

  const close = useCallback(() => onClose(), [onClose])

  const goToActive = useCallback(() => {
    const product = results[activeIdx]
    if (!product?.slug) return
    close()
    router.push(`/urun/${product.slug}`)
  }, [results, activeIdx, close, router])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (results.length === 0) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => (i + 1) % results.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => (i - 1 + results.length) % results.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        goToActive()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results.length, close, goToActive])

  if (!open) return null

  const showEmpty = query.trim().length < 2
  const showNoResult = !showEmpty && !loading && results.length === 0

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Ürün arama">
      <button
        type="button"
        aria-label="Aramayı kapat"
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default bg-overlay-dim"
      />

      <div className="relative mx-auto w-full max-w-editorial border-b border-hairline-light bg-surface-container-low shadow-[0_12px_40px_rgb(28_57_45/0.08)]">
        <div className="ed-section-inner flex items-center gap-space-md border-b border-hairline-light py-space-md">
          <label className="sr-only" htmlFor="editorial-search-input">
            Ürün ara
          </label>
          <input
            id="editorial-search-input"
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder={placeholder}
            aria-label="Ürün ara"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-body-lg text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded-full px-3 py-2 font-body-md text-body-sm text-primary underline decoration-hairline-light underline-offset-4 transition-colors hover:decoration-[var(--color-honey-amber-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Kapat
          </button>
        </div>

        <div className="ed-section-inner max-h-[min(60vh,32rem)] overflow-y-auto py-space-md">
          {showEmpty ? (
            <p className="font-body-md text-body-md text-on-surface-variant">{emptyHint}</p>
          ) : loading ? (
            <p className="font-body-md text-body-md text-on-surface-variant" aria-live="polite">
              Aranıyor…
            </p>
          ) : showNoResult ? (
            <div className="flex flex-col gap-space-sm">
              <p className="font-body-md text-body-md text-on-surface-variant">
                &ldquo;{query.trim()}&rdquo; için sonuç bulunamadı.
              </p>
              <Link
                href="/koleksiyon"
                onClick={close}
                className="font-body-md text-body-md text-primary underline decoration-hairline-light underline-offset-4"
              >
                Tüm koleksiyona göz atın
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-1" role="listbox" aria-label="Arama sonuçları">
              {results.map((product, i) => {
                const price = getProductStartingPrice(product, Date.now(), {
                  ...catalogPricingOpts,
                  productId: product.id,
                  categoryId: product.category_id,
                })
                const image = getProductImage(product)
                const active = i === activeIdx
                return (
                  <li key={product.id} role="option" aria-selected={active}>
                    <Link
                      href={`/urun/${product.slug}`}
                      onClick={close}
                      onMouseEnter={() => setActiveIdx(i)}
                      className={`flex items-start gap-2 rounded-2xl border border-transparent px-2 py-space-sm transition-colors sm:gap-space-md ${
                        active ? 'border-hairline-light bg-surface' : 'hover:bg-surface'
                      }`}
                    >
                      <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface">
                        {image ? (
                          <Image src={image} alt="" fill sizes="56px" className="object-cover" />
                        ) : null}
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="break-words font-body-sm text-[11px] uppercase leading-tight tracking-[0.08em] text-honey-amber-text">
                          {product.category?.name ?? 'Koleksiyon'}
                        </span>
                        <span className="break-words font-headline-sm text-base font-normal leading-snug text-on-surface">
                          {product.name}
                        </span>
                      </span>

                      <span className="w-[5.5rem] shrink-0 text-right sm:w-[6.75rem]">
                        <ProductPriceRow price={price} size="inline" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}