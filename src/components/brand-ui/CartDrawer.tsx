'use client'

// ═══════════════════════════════════════════════════════════════
// Sepet çekmecesi — brand-ui (2025 vitrin)
// ─ Toplamlar: /api/cart/validate + cart-totals (kampanya/kargo ile uyumlu)
// ─ Sepet dispatch mantığı değişmez
// ═══════════════════════════════════════════════════════════════

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import Image from 'next/image'
import { ArrowRight, Truck, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { MAX_CUSTOMER_ORDER_QTY, useCart } from '@/lib/cart-context'
import {
  freeShippingProgress,
  summarizeCartAmounts,
} from '@/lib/cart-totals'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
import { SHIPPING_WINDOW } from '@/lib/shipping-copy'
import { standardShippingCost } from '@/lib/standard-shipping'
import {
  INTRO_FREE_SHIPPING_LABEL,
  introPackageListPrice,
  isIntroPackageSlug,
  packageImageSrcSet,
} from '@/lib/intro-packages'
import PackagePhoto from '@/components/product/PackagePhoto'
import { formatPrice } from '@/lib/format'
import FreeShippingProgress from './FreeShippingProgress'
import PriceBreakdown from './PriceBreakdown'
import QuantityStepper from './QuantityStepper'
import type { PriceBreakdownRow } from './types'

const checkoutBtnClass =
  'inline-flex w-full items-center justify-between gap-2 radius-brand-pill bg-primary px-5 py-3.5 font-headline-sm text-headline-sm text-on-primary transition-[background-color] duration-[var(--brand-duration-normal)] hover:bg-[var(--brand-color-primary-hover)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-color-accent)]'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function getFocusableNodes(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
  )
}

export default function CartDrawer() {
  const titleId = useId()
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const continueShoppingRef = useRef<HTMLAnchorElement>(null)
  const focusAfterRemoveRef = useRef<{ targetId: string | 'continue' } | null>(null)

  const {
    items,
    dispatch,
    isOpen,
    closeCart,
    itemCount,
    validation,
    validationLoading,
    validationError,
  } = useCart()

  const amounts = useMemo(() => {
    if (validation) {
      return summarizeCartAmounts(validation.totals, validation.campaign)
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    // Sunucu doğrulaması gelene kadar da paket kargosu liste tutarına bakar.
    const shipping = standardShippingCost(
      items.map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
        unitPrice: item.price,
        listUnitPrice: isIntroPackageSlug(item.slug)
          ? (introPackageListPrice(item.slug) ?? item.price)
          : item.price,
      })),
      subtotal,
      {
        flat_fee: SHIPPING_FLAT_FEE,
        free_threshold: SHIPPING_FREE_THRESHOLD,
        courier_name: '',
      },
    )
    return summarizeCartAmounts(
      {
        subtotal,
        taxAmount: 0,
        shippingCost: shipping,
        discountAmount: 0,
        total: subtotal + shipping,
      },
      null,
    )
  }, [validation, items])

  const freeThreshold =
    validation?.shipping.free_threshold ?? SHIPPING_FREE_THRESHOLD
  const discountedSubtotal = validation?.totals.subtotal ?? amounts.productTotal - amounts.discount
  const shippingForProgress = validation?.totals.shippingCost ?? amounts.shipping
  const { progress, remaining } = freeShippingProgress(
    discountedSubtotal,
    freeThreshold,
    shippingForProgress,
  )
  const hasFreeShipping = shippingForProgress <= 0 && discountedSubtotal > 0

  const breakdownRows: PriceBreakdownRow[] = useMemo(() => {
    const rows: PriceBreakdownRow[] = [
      { label: 'Ürün tutarı', value: formatPrice(amounts.productTotal) },
    ]
    if (amounts.discount > 0 && amounts.discountLabel) {
      rows.push({
        label: amounts.discountLabel,
        value: `-${formatPrice(amounts.discount)}`,
        emphasis: 'discount',
      })
    }
    rows.push({
      label: 'Kargo',
      value: amounts.shipping > 0 ? formatPrice(amounts.shipping) : 'Ücretsiz',
    })
    return rows
  }, [amounts])

  const removeItem = useCallback(
    (id: string) => {
      const index = items.findIndex((i) => i.id === id)
      if (index === -1) return
      const nextItem = items[index + 1] ?? items[index - 1]
      if (nextItem && items.length > 1) {
        focusAfterRemoveRef.current = { targetId: nextItem.id }
      } else {
        focusAfterRemoveRef.current = { targetId: 'continue' }
      }
      dispatch({ type: 'REMOVE', id })
    },
    [dispatch, items],
  )

  useLayoutEffect(() => {
    const pending = focusAfterRemoveRef.current
    if (!pending || !isOpen) return
    focusAfterRemoveRef.current = null
    if (pending.targetId === 'continue') {
      continueShoppingRef.current?.focus()
      return
    }
    const row = panelRef.current?.querySelector<HTMLElement>(
      `[data-cart-line="${pending.targetId}"]`,
    )
    const focusable = row ? getFocusableNodes(row) : []
    ;(focusable[0] ?? continueShoppingRef.current)?.focus()
  }, [items, isOpen])

  useEffect(() => {
    if (!isOpen) return

    closeRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeCart()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return

      const focusables = getFocusableNodes(panelRef.current)
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (e.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !active || !panelRef.current.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeCart])

  if (!isOpen) return null

  return (
    <div className="brand-ui fixed inset-0 z-[70]" data-brand-preview="drsenol">
      <button
        type="button"
        aria-label="Sepeti kapat"
        onClick={closeCart}
        className="absolute inset-0 h-full w-full cursor-default bg-[rgba(26,36,32,0.35)]"
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute right-0 top-0 flex h-full w-full max-w-[min(100%,26rem)] flex-col border-l border-[var(--brand-color-outline)] bg-surface shadow-none"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--brand-color-outline)] px-5 py-4">
          <h2
            id={titleId}
            className="cart-drawer-title text-[1.75rem] leading-tight text-on-surface"
          >
            Sepetim{' '}
            <span className="tabular-nums text-[#3e4a44]" aria-label={`${itemCount} ürün`}>
              ({itemCount})
            </span>
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeCart}
            className="storefront-tool text-on-surface"
            aria-label="Sepeti kapat"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        <div className="flex flex-1 flex-col overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-12 text-center">
              <p className="font-headline-sm text-body-md text-on-surface">Sepetiniz boş.</p>
              <Link
                ref={continueShoppingRef}
                href="/koleksiyon"
                onClick={closeCart}
                className="font-body-md text-body-md text-primary underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:decoration-[var(--brand-color-primary)]"
              >
                Alışverişe devam et
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-[var(--brand-color-outline)]">
              {items.map((item) => (
                <li
                  key={item.id}
                  data-cart-line={item.id}
                  className="relative flex gap-3 px-5 py-4"
                >
                  <Link
                    href={`/urun/${item.slug}`}
                    onClick={closeCart}
                    className="relative block h-[4.5rem] w-[3.75rem] shrink-0 overflow-hidden rounded-lg bg-surface-container-low"
                  >
                    {item.image ? (
                      packageImageSrcSet(item.image) ? (
                        <PackagePhoto src={item.image} alt={item.name} sizes="72px" />
                      ) : (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="60px"
                        className="object-cover"
                      />
                      )
                    ) : null}
                  </Link>

                  <div className="min-w-0 flex-1 pr-6">
                    <Link
                      href={`/urun/${item.slug}`}
                      onClick={closeCart}
                      className="font-headline-sm text-body-md font-medium text-on-surface hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    {item.variantLabel ? (
                      <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                        {item.variantLabel}
                      </p>
                    ) : null}
                    {isIntroPackageSlug(item.slug) ? (
                      <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                        {INTRO_FREE_SHIPPING_LABEL}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <QuantityStepper
                        value={item.quantity}
                        min={1}
                        max={item.maxQuantity ?? MAX_CUSTOMER_ORDER_QTY}
                        onChange={(quantity) =>
                          dispatch({ type: 'SET_QTY', id: item.id, quantity })
                        }
                      />
                      <p className="font-headline-sm text-body-md font-semibold tabular-nums text-on-surface">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`${item.name} ürününü kaldır`}
                    onClick={() => removeItem(item.id)}
                    className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center text-on-surface-variant hover:text-on-surface"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <footer className="shrink-0 border-t border-[var(--brand-color-outline)] px-5 py-5">
            {freeThreshold > 0 ? (
              <FreeShippingProgress
                className="mb-4"
                progress={hasFreeShipping ? 1 : progress}
                message={
                  hasFreeShipping ? undefined : (
                    <>
                      Ücretsiz kargoya{' '}
                      <strong className="font-semibold text-on-surface">
                        {formatPrice(remaining)}
                      </strong>{' '}
                      kaldı.
                    </>
                  )
                }
                captionBelow={hasFreeShipping ? 'Ücretsiz kargo kazandınız.' : undefined}
              />
            ) : null}

            {validationError ? (
              <p className="mb-3 font-body-sm text-body-sm" style={{ color: '#8C3A3A' }} role="alert">
                {validationError}
              </p>
            ) : null}

            <p className="mb-4 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
              <Truck className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
              Tahmini teslimat {SHIPPING_WINDOW}
            </p>

            <PriceBreakdown
              rows={breakdownRows}
              totalLabel="Tahmini toplam"
              totalHint="KDV dahil"
              totalValue={
                validationLoading && !validation
                  ? '…'
                  : formatPrice(amounts.estimatedTotal)
              }
              className="mb-5"
            />

            <Link href="/odeme" onClick={closeCart} className={checkoutBtnClass}>
              Ödemeye geç
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>

            <div className="mt-4 text-center">
              <Link
                ref={items.length > 0 ? continueShoppingRef : undefined}
                href="/koleksiyon"
                onClick={closeCart}
                className="font-body-md text-body-md text-on-surface-variant underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:text-on-surface"
              >
                Alışverişe devam et
              </Link>
            </div>
          </footer>
        ) : null}
      </aside>
    </div>
  )
}