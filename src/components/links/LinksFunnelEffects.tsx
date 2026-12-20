'use client'

import { useEffect } from 'react'
import { trackLinksFunnel } from '@/lib/links-attribution'

export function LinksCheckoutFunnel() {
  useEffect(() => {
    trackLinksFunnel('Checkout Start')
  }, [])
  return null
}

export function LinksPurchaseFunnel({ orderNumber }: { orderNumber?: string | null }) {
  useEffect(() => {
    if (!orderNumber?.trim()) return
    trackLinksFunnel('Purchase Complete', { orderNumber: orderNumber.trim() })
  }, [orderNumber])
  return null
}