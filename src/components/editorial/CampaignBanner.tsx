'use client'

import CampaignBar from '@/components/brand-ui/CampaignBar'
import {
  formatCampaignBarMessages,
  formatCampaignBarShippingFallback,
} from '@/lib/campaign-bar-copy'
import { useLocale } from 'next-intl'

/** Üst şerit — CampaignBar sarmalayıcı (eski import yolları için). */
export default function CampaignBanner() {
  const locale = useLocale() as 'tr' | 'en'
  const copy = formatCampaignBarMessages(locale)
  const fallback = formatCampaignBarShippingFallback(locale)
  return (
    <CampaignBar {...copy} fallbackMobile={fallback.mobile} fallbackDesktop={fallback.desktop} />
  )
}