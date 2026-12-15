'use client'

import type { ReactNode } from 'react'
import { ShoppingBag } from 'lucide-react'
import { CART_TRIGGER_ID, useCart } from '@/lib/cart-context'

export type CartTriggerButtonProps = {
  label: ReactNode
  className?: string
  badgeClassName?: string
  icon?: ReactNode
  /** Rozet yerine "Sepet (3)" gibi metin (masaüstü). */
  countInLabel?: boolean
  labelPrefix?: string
}

/** Sepet çekmecesini açar; odak `#${CART_TRIGGER_ID}` ile kapanışta eşleşir. */
export default function CartTriggerButton({
  label,
  className,
  badgeClassName,
  icon,
  countInLabel = false,
  labelPrefix = 'Sepet',
}: CartTriggerButtonProps) {
  const { itemCount, openCart, isOpen } = useCart()

  const cartAria = `${labelPrefix} (${itemCount})`

  return (
    <button
      id={CART_TRIGGER_ID}
      type="button"
      onClick={openCart}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-label={countInLabel ? cartAria : undefined}
      className={className}
    >
      {icon ?? <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />}
      {countInLabel ? (
        <>
          <span className="hidden min-[431px]:inline font-nav-caps text-[0.6875rem] uppercase tracking-[0.12em]">
            {cartAria}
          </span>
          <span className={`${badgeClassName ?? ''} min-[431px]:hidden`} aria-hidden>
            {itemCount}
          </span>
        </>
      ) : (
        <>
          {label}
          <span className={badgeClassName} aria-hidden>
            {itemCount}
          </span>
        </>
      )}
    </button>
  )
}