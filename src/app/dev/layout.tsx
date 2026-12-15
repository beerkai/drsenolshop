import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { isDevRouteEnabled } from '@/lib/dev-routes'
import { brandPreviewFontClassName } from '@/lib/fonts/brand-preview-fonts'
import '../globals.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Brand UI preview',
  robots: { index: false, follow: false },
}

/** /dev/* — locale dışı iç önizleme; canlı vitrin layout'unu kullanmaz. */
export default function DevRootLayout({ children }: { children: React.ReactNode }) {
  if (!isDevRouteEnabled()) notFound()

  return (
    <html lang="tr" data-brand="drsenol" className={brandPreviewFontClassName}>
      <body className="bg-surface text-on-surface">{children}</body>
    </html>
  )
}