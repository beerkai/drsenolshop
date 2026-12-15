'use client'

import SiteHeader, { type SiteHeaderProps } from '@/components/brand-ui/SiteHeader'

/** @deprecated Doğrudan SiteHeader kullanın; layout uyumu için alias. */
export type EditorialHeaderProps = SiteHeaderProps

export default function EditorialHeader(props: EditorialHeaderProps) {
  return <SiteHeader {...props} />
}