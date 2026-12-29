'use client'

import { useEffect, useId, useRef } from 'react'
import { useCatalogPricingOpts } from '@/lib/catalog-pricing-context'
import { formatPrice, getVariantDisplayLabel, getVariantPrice, getVariantStock } from '@/types'
import type { ProductVariant, ProductWithRelations } from '@/types'
import { sortVariantsForPicker } from '@/lib/quick-add-variants'

type Props = {
  open: boolean
  product: ProductWithRelations
  variants: ProductVariant[]
  onClose: () => void
  onConfirm: (variant: ProductVariant) => void
}

export default function QuickAddVariantSheet({
  open,
  product,
  variants,
  onClose,
  onConfirm,
}: Props) {
  const pricingOpts = useCatalogPricingOpts({
    productId: product.id,
    categoryId: product.category_id,
  })
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const ordered = sortVariantsForPicker(variants)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
  }, [open])

  if (!open) return null

  return (
  <>
      <style>{`
        .qav-backdrop {
          position: fixed;
          inset: 0;
          z-index: 65;
          background: rgb(10 9 8 / 0.35);
        }
        .qav-panel {
          position: fixed;
          z-index: 66;
          left: 50%;
          bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
          transform: translateX(-50%);
          width: min(calc(100% - 20px), 22rem);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg, 0.75rem);
          background: var(--color-surface);
          box-shadow: var(--brand-shadow-floating);
          padding: 12px 14px;
          max-height: min(50vh, 320px);
          overflow: auto;
        }
        .qav-option {
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 2.75rem;
          padding: 8px 10px;
          text-align: left;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-lowest);
          font-family: var(--font-body-sm);
          font-size: 14px;
          transition: border-color 0.15s, background 0.15s;
        }
        .qav-option:hover {
          border-color: var(--color-primary);
          background: var(--color-surface-container-low);
        }
        .qav-option:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 2px;
        }
      `}</style>

      <button
        type="button"
        className="qav-backdrop"
        aria-label="Boy seçimini kapat"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="qav-panel brand-ui"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <p
          id={titleId}
          className="m-0 mb-2 font-nav-caps text-[10px] uppercase tracking-[0.14em] text-on-surface-variant"
        >
          Boy seç · {product.name}
        </p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {ordered.map((v) => {
            const stock = getVariantStock(v)
            const price = getVariantPrice(v, Date.now(), product.slug, pricingOpts)
            const label = getVariantDisplayLabel(v)
            return (
              <li key={v.id}>
                <button
                  type="button"
                  className="qav-option"
                  onClick={() => onConfirm(v)}
                  aria-label={`${product.name}, ${label}, ${formatPrice(price.current)}, stok ${stock}`}
                >
                  <span className="font-medium text-on-surface">{label}</span>
                  <span className="shrink-0 text-right tabular-nums text-on-surface-variant">
                    {formatPrice(price.current)}
                    <span className="ml-2 text-[11px] uppercase tracking-wide">Stok {stock}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full min-h-10 font-nav-caps text-[10px] uppercase tracking-[0.12em] text-on-surface-variant underline underline-offset-4"
        >
          Vazgeç
        </button>
      </div>
    </>
  )
}