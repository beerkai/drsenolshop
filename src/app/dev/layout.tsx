import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans, Inter, Source_Serif_4 } from 'next/font/google'
import '../globals.css'

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500'],
})

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400', '500'],
})

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif-4',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
})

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
  return (
    <html
      lang="tr"
      data-brand="drsenol"
      className={`${inter.variable} ${dmSans.variable} ${sourceSerif4.variable} ${cormorant.variable}`}
    >
      <body className="bg-surface text-on-surface">{children}</body>
    </html>
  )
}