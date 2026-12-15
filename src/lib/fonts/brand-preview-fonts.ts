import { Cormorant_Garamond, DM_Sans, Inter, Source_Serif_4 } from 'next/font/google'

/** Vitrin ile aynı Inter yüklemesi — /dev önizlemesi canlı sayfaları etkilemez */
export const brandPreviewInter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500'],
  preload: false,
})

/** Locale layout ile birebir: yalnızca 300/400 */
export const brandPreviewDmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400'],
  preload: false,
})

export const brandPreviewSourceSerif4 = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif-4',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  preload: false,
})

export const brandPreviewCormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  preload: false,
})

export const brandPreviewFontClassName = [
  brandPreviewInter.variable,
  brandPreviewDmSans.variable,
  brandPreviewSourceSerif4.variable,
  brandPreviewCormorant.variable,
].join(' ')