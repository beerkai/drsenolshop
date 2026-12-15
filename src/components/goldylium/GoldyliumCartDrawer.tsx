'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
import { formatPrice } from '@/types'
import Button from '@/components/brand-ui/Button'

export default function GoldyliumCartDrawer() {
  const { items, dispatch, isOpen, closeCart, itemCount, subtotal } = useCart()

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [isOpen, closeCart])

  if (!isOpen) return null

  const shipping = subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FLAT_FEE
  const total = subtotal + shipping

  return (
    <div className="brand-ui fixed inset-0 z-[70]" data-brand-preview="goldylium" role="presentation">
      <button
        type="button"
        aria-label="Sepeti kapat"
        onClick={closeCart}
        style={{ position: 'absolute', inset: 0, background: 'rgba(5, 18, 40, 0.45)' }}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sepet"
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: 'min(460px, 100%)',
          background: 'var(--brand-color-background)',
          color: 'var(--brand-color-on-surface)',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid var(--brand-color-outline)',
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--brand-color-outline)',
          }}
        >
          <span style={{ letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.75rem' }}>
            Sepetim · {itemCount}
          </span>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Kapat"
            style={{ fontSize: '1.5rem', minWidth: 44, minHeight: 44 }}
          >
            ×
          </button>
        </header>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem' }}>
          {items.length === 0 ? (
            <p style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--brand-color-on-surface-muted)' }}>
              Sepetiniz boş.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid var(--brand-color-outline)',
                }}
              >
                <div style={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
                  {item.image ? (
                    <Image src={item.image} alt="" fill sizes="72px" style={{ objectFit: 'contain' }} />
                  ) : null}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500 }}>{item.name}</p>
                  <p style={{ fontSize: '1rem', lineHeight: 1.5, color: '#0c2039' }}>
                    {item.listPrice && item.listPrice > item.price ? (
                      <>
                        <span style={{ textDecoration: 'line-through', color: '#305579', fontWeight: 500, marginRight: '0.4rem' }}>
                          {formatPrice(item.listPrice)}
                        </span>
                        <span style={{ fontWeight: 600 }}>{formatPrice(item.price)}</span>
                        <span style={{ marginLeft: '0.4rem', color: '#745B1B', fontWeight: 600 }}>
                          %{Math.round((1 - item.price / item.listPrice) * 100)}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontWeight: 600 }}>{formatPrice(item.price)}</span>
                    )}
                    <span style={{ color: '#305579', fontWeight: 500 }}> · Adet {item.quantity}</span>
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      aria-label="Azalt"
                      onClick={() => dispatch({ type: 'SET_QTY', id: item.id, quantity: item.quantity - 1 })}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label="Artır"
                      onClick={() => dispatch({ type: 'SET_QTY', id: item.id, quantity: item.quantity + 1 })}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <footer style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--brand-color-outline)' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Ara toplam</span>
            <span>{formatPrice(subtotal)}</span>
          </p>
          <p
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '1rem',
              color: 'var(--brand-color-on-surface-muted)',
              fontSize: '0.875rem',
            }}
          >
            <span>Kargo</span>
            <span>{shipping === 0 ? 'Ücretsiz' : formatPrice(shipping)}</span>
          </p>
          <Button href="/odeme" onClick={closeCart}>
            Ödemeye geç · {formatPrice(total)}
          </Button>
          <Link
            href="/koleksiyon"
            onClick={closeCart}
            style={{ display: 'block', textAlign: 'center', marginTop: '0.75rem', fontSize: '0.875rem' }}
          >
            Koleksiyona dön
          </Link>
        </footer>
      </aside>
    </div>
  )
}