'use client'

import { useEffect } from 'react'
import { CartProvider } from '@/lib/cart-context'
import { WishlistProvider } from '@/lib/wishlist-context'
import { ProductLabelsProvider } from '@/lib/product-labels-context'
import { defaultProductLabels, type ProductLabels } from '@/lib/cms/product-labels'
import CartDrawer from '@/components/brand-ui/CartDrawer'
import { setCatalogPricingSnapshot } from '@/lib/catalog-discounts'
import type { CatalogDiscountIndex } from '@/lib/catalog-discounts-types'

export function Providers({
  children,
  productLabels = defaultProductLabels,
  catalogPricingSnapshot = null,
}: {
  children: React.ReactNode
  productLabels?: ProductLabels
  catalogPricingSnapshot?: CatalogDiscountIndex | null
}) {
  useEffect(() => {
    setCatalogPricingSnapshot(catalogPricingSnapshot)
  }, [catalogPricingSnapshot])

  return (
    <ProductLabelsProvider value={productLabels}>
      <WishlistProvider>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </WishlistProvider>
    </ProductLabelsProvider>
  )
}
