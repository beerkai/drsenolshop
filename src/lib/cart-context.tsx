'use client'

import { createContext, useContext, useReducer, useEffect, useState, useRef, useCallback } from 'react'
import type { Dispatch } from 'react'
import { MAX_CUSTOMER_ORDER_QTY } from '@/lib/order-qty'
import type { CartTotals } from '@/lib/cart-totals'
import type { CartCampaignSummary } from '@/lib/cart-summary'

export { MAX_CUSTOMER_ORDER_QTY, customerOrderCap } from '@/lib/order-qty'

/** Sepet simgesi — çekmece kapanınca odak buraya döner */
export const CART_TRIGGER_ID = 'storefront-cart-trigger'

export type CartLineRemovalNotice = {
  productId: string
  variantId: string | null
  name: string
  message: string
  suggestHref?: string
}

export type CartValidationSnapshot = {
  totals: CartTotals
  shipping: {
    flat_fee: number
    free_threshold: number
    cost: number
    courier_name?: string
  }
  campaign: CartCampaignSummary | null
  removed?: CartLineRemovalNotice[]
}

export interface CartItem {
  id: string
  productId: string
  variantId: string | null
  name: string
  slug: string
  image: string | null
  price: number
  variantLabel: string | null
  quantity: number
  /** Bu kalem için izin verilen üst adet. Eski sepetlerde yoksa 150 kabul edilir. */
  maxQuantity?: number
}

type CartAction =
  | { type: 'LOAD'; items: CartItem[] }
  | { type: 'ADD'; item: Omit<CartItem, 'id' | 'quantity'>; quantity?: number }
  | { type: 'REMOVE'; id: string }
  | { type: 'SET_QTY'; id: string; quantity: number }
  | { type: 'REPRICE'; lines: { productId: string; variantId: string | null; unitPrice: number }[] }
  | { type: 'CLEAR' }

function makeId(productId: string, variantId: string | null): string {
  return `${productId}:${variantId ?? 'base'}`
}

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'LOAD':
      return action.items
    case 'ADD': {
      const id = makeId(action.item.productId, action.item.variantId)
      const cap = action.item.maxQuantity ?? MAX_CUSTOMER_ORDER_QTY
      const qty = Math.min(Math.max(1, action.quantity ?? 1), cap)
      const existing = items.find(i => i.id === id)
      if (existing) {
        const lineCap = Math.min(existing.maxQuantity ?? MAX_CUSTOMER_ORDER_QTY, cap)
        return items.map(i => i.id === id
          ? { ...i, ...action.item, id, maxQuantity: lineCap, quantity: Math.min(i.quantity + qty, lineCap) }
          : i)
      }
      return [...items, { ...action.item, id, maxQuantity: cap, quantity: qty }]
    }
    case 'REMOVE':
      return items.filter(i => i.id !== action.id)
    case 'SET_QTY':
      if (action.quantity <= 0) return items.filter(i => i.id !== action.id)
      return items.map(i => {
        if (i.id !== action.id) return i
        const cap = i.maxQuantity ?? MAX_CUSTOMER_ORDER_QTY
        return { ...i, quantity: Math.min(action.quantity, cap) }
      })
    case 'REPRICE': {
      const prices = new Map(
        action.lines.map((line) => [`${line.productId}:${line.variantId ?? 'base'}`, line.unitPrice]),
      )
      let changed = false
      const next = items.map((item) => {
        const price = prices.get(item.id)
        if (price === undefined || price === item.price) return item
        changed = true
        return { ...item, price }
      })
      return changed ? next : items
    }
    case 'CLEAR':
      return []
    default:
      return items
  }
}

interface CartContextValue {
  items: CartItem[]
  dispatch: Dispatch<CartAction>
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  itemCount: number
  subtotal: number
  validation: CartValidationSnapshot | null
  validationLoading: boolean
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [validation, setValidation] = useState<CartValidationSnapshot | null>(null)
  const [validationLoading, setValidationLoading] = useState(false)
  const itemsRef = useRef(items)
  itemsRef.current = items

  const closeCart = useCallback(() => {
    setIsOpen(false)
    requestAnimationFrame(() => {
      document.getElementById(CART_TRIGGER_ID)?.focus()
    })
  }, [])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('drsenol-cart')
      if (stored) dispatch({ type: 'LOAD', items: JSON.parse(stored) })
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('drsenol-cart', JSON.stringify(items))
  }, [items, hydrated])

  // Sepet fiyatı sunucudaki satış fiyatıdır (kampanya dahil). localStorage'a güvenilmez.
  const priceSignature = items.map((item) => `${item.productId}:${item.variantId ?? ''}:${item.quantity}`).join('|')
  useEffect(() => {
    if (!hydrated) return
    if (!priceSignature) {
      setValidation(null)
      setValidationLoading(false)
      return
    }
    const controller = new AbortController()
    setValidationLoading(true)
    const payload = itemsRef.current.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      name: item.name,
    }))
    fetch('/api/cart/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: payload }),
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data?.ok || !Array.isArray(data.lines)) return
        dispatch({
          type: 'REPRICE',
          lines: data.lines.map((line: { productId: string; variantId: string | null; unitPrice: number }) => ({
            productId: line.productId,
            variantId: line.variantId,
            unitPrice: line.unitPrice,
          })),
        })
        if (Array.isArray(data.removed) && data.removed.length > 0) {
          for (const row of data.removed as CartLineRemovalNotice[]) {
            const id = `${row.productId}:${row.variantId ?? 'base'}`
            dispatch({ type: 'REMOVE', id })
          }
          setIsOpen(true)
        }
        if (data.totals && data.shipping) {
          setValidation({
            totals: data.totals,
            shipping: data.shipping,
            campaign: data.campaign ?? null,
            removed: Array.isArray(data.removed) ? data.removed : [],
          })
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setValidationLoading(false)
      })
    return () => controller.abort()
  }, [hydrated, priceSignature])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const itemCount = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{
      items,
      dispatch,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart,
      itemCount,
      subtotal,
      validation,
      validationLoading,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
