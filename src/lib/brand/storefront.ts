// ═══════════════════════════════════════════════════════════════
// Vitrin markası — UI dallanması için tek kaynak
// ═══════════════════════════════════════════════════════════════

import { getBrand } from './get-brand'

export function isGoldyliumStorefront(): boolean {
  return getBrand() === 'goldylium'
}

export function isDrSenolStorefront(): boolean {
  return getBrand() === 'drsenol'
}

/** next.config redirects: yalnızca drsenol.shop vitrininde Goldylium çıkışı */
export function shouldApplyGoldyliumExitRedirects(): boolean {
  return !isGoldyliumStorefront()
}