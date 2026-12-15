import { Bodoni_Moda, Manrope } from 'next/font/google'

/**
 * Goldylium'a özel çift. Dr. Şenol (Inter, DM Sans, Source Serif 4,
 * JetBrains Mono, Cormorant) bu değişkenleri yüklemez.
 * latin-ext: ğ ş ı İ ö ü ç.
 */
export const goldyliumDisplay = Bodoni_Moda({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-goldylium-display',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
})

export const goldyliumSans = Manrope({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-goldylium-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})
