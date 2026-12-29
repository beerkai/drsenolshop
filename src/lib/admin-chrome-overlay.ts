/** Komut paleti / mobil nav açıldığında alt z-index çekmeceleri kapat (custom event). */
export const ADMIN_CHROME_OVERLAY_OPEN = 'pn-admin-chrome-overlay-open'

export function notifyAdminChromeOverlayOpen(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(ADMIN_CHROME_OVERLAY_OPEN))
}