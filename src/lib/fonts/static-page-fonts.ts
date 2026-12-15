import { Source_Serif_4 } from 'next/font/google'

/** Statik / hesap sayfalarında başlık serif — locale layout’a dokunmadan yüklenir. */
export const staticPageSourceSerif4 = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif-4',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  preload: false,
})

export const staticPageFontClassName = staticPageSourceSerif4.variable