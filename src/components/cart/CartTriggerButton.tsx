'use client'

import type { ReactNode } from 'react'
import { ShoppingBag } from 'lucide-react'
import { CART_TRIGGER_ID, useCart } from '@/lib/cart-context'

export type CartTriggerButtonProps = {
  label: ReactNode
  className?: string
  badgeClassName?: string
  icon?: ReactNode
}

/** Sepet çekmecesini açar; odak `#${CART_TRIGGER_ID}` ile kapanışta eşleşir. */
export default function CartTriggerButton({
  label,
  className,
  badgeClassName,
  icon,
}: CartTriggerButtonProps) {
  const { itemCount, openCart, isOpen } = useCart()

  return (
    <button
      id={CART_TRIGGER_ID}
      type="button"
      onClick={openCart}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      className={className}
    >
      {icon ?? <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />}
      {label}
      <span className={badgeClassName} aria-hidden>
        {itemCount}
      </span>
    </button>
  )
}