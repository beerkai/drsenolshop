import { getBrand } from '@/lib/brand/get-brand'

// drsenol vitrininde İngilizce kapalı. NEXT_PUBLIC_BRAND=goldylium
// markası /en sayfalarını ve dil seçicisini olduğu gibi tutar.

export function isEnglishStorefrontHidden(): boolean {
  return getBrand() !== 'goldylium'
}

/**
 * /en, /en/..., /en/en ve /tr/en yığınını tek hedefe indirir.
 * Baştaki tr/en parçaları bir kez soyulur; /sepet zaten ana sayfaya
 * gittiği için ara durak olmaz. Saf /tr/... yollarına dokunulmaz.
 */
export function turkishPathForHiddenEnglish(pathname: string): string | null {
  if (!isEnglishStorefrontHidden()) return null

  const parts = pathname.split('/').filter(Boolean)
  let index = 0
  let sawEn = false
  while (index < parts.length && (parts[index] === 'en' || parts[index] === 'tr')) {
    if (parts[index] === 'en') sawEn = true
    index += 1
  }
  if (!sawEn) return null

  const rest = parts.slice(index).join('/')
  let target = rest ? `/${rest}` : '/'
  if (target === '/sepet') target = '/'
  if (target === pathname) return null
  return target
}
