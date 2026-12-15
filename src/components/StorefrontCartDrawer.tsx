'use client'

import { getBrand } from '@/lib/brand'
import CartDrawer from '@/components/brand-ui/CartDrawer'
import GoldyliumCartDrawer from '@/components/goldylium/GoldyliumCartDrawer'

export default function StorefrontCartDrawer() {
  return getBrand() === 'goldylium' ? <GoldyliumCartDrawer /> : <CartDrawer />
}