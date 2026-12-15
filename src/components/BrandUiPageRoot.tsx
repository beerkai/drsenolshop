import type { ReactNode } from 'react'
import { staticPageFontClassName } from '@/lib/fonts/static-page-fonts'

/** Dr. Şenol brand-ui token katmanı — Header/Footer dışında main alanına sarın. */
export default function BrandUiPageRoot({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`brand-ui static-page-brand ${staticPageFontClassName} ${className}`.trim()}>
      {children}
    </div>
  )
}