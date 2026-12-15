import type { ReactNode } from 'react'

export type BrandButtonVariant = 'primary' | 'secondary' | 'link'

export type ProductCardTone = 'sage' | 'lavender' | 'sand' | 'honey'

export type PriceBreakdownRow = {
  label: string
  value: string
  /** İndirim satırı gibi vurgulu gösterim */
  emphasis?: 'discount' | 'default'
}

export type TrustStripItem = {
  id: string
  label: string
  icon?: ReactNode
}

export type SizeChipOption = {
  id: string
  label: string
  disabled?: boolean
}

export type AccordionItem = {
  id: string
  title: string
  content: ReactNode
}