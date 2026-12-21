'use client'

import { useEffect } from 'react'
import { trackLinksFunnel } from '@/lib/links-attribution'

export function LinksCheckoutFunnel() {
  useEffect(() => {
    trackLinksFunnel('Checkout Start')
  }, [])
  return null
}

export function LinksPurchaseFunnel({
  orderNumber,
  paymentCaptured,
}: {
  orderNumber?: string | null
  paymentCaptured: boolean
}) {
  useEffect(() => {
    const no = orderNumber?.trim()
    if (!paymentCaptured || !no) return
    // Sipariş numarası sipariş sayfasının erişim anahtarıdır; olay özelliğine konmaz.
    trackLinksFunnel('Purchase Complete', undefined, no)
  }, [orderNumber, paymentCaptured])
  return null
}