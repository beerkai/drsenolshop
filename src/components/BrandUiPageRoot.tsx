import type { ReactNode } from 'react'

/** Dr. Şenol brand-ui token katmanı — Header/Footer dışında main alanına sarın. */
export default function BrandUiPageRoot({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`brand-ui static-page-brand ${className}`.trim()}>{children}</div>
}