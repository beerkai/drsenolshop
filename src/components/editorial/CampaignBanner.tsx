'use client'

import CampaignBar from '@/components/brand-ui/CampaignBar'
import { formatCampaignBarMessage } from '@/lib/campaign-bar-copy'
import { useLocale } from 'next-intl'

/** Üst şerit — CampaignBar sarmalayıcı (eski import yolları için). */
export default function CampaignBanner() {
  const locale = useLocale() as 'tr' | 'en'
  return <CampaignBar message={formatCampaignBarMessage(locale)} />
}