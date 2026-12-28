import { Archivo, IBM_Plex_Sans, Space_Grotesk } from 'next/font/google'

/** Varyant 2 — başlık / display (Archivo) */
export const fontArchivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-archivo',
  display: 'swap',
  weight: ['500', '600', '700'],
})

/** Varyant 2 — gövde / UI (IBM Plex Sans) */
export const fontIbmPlexSans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-ibm-plex',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

/** Varyant 2 — rakam / plaka / kod (Space Grotesk + tabular-nums) */
export const fontSpaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: ['500', '600', '700'],
})

export const appFontClassName = [fontArchivo.variable, fontIbmPlexSans.variable, fontSpaceGrotesk.variable].join(' ')