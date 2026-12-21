// ═══════════════════════════════════════════════════════════════
// Meta Pixel — tarayıcı (yalnız istemci modüllerinden çağrılır)
// ─ Betik yalnız: bayrak açık + geçerli sürümde pazarlama izni +
//   hassas olmayan sayfa. Aksi halde fbq hiç tanımlanmaz, çerez yazılmaz.
// ─ Otomatik yapılandırma (otomatik olaylar) kapalı; advanced matching
//   için kullanıcı verisi verilmez; noscript görseli yok.
// ─ PageView'i Pixel'in history dinleyicisi değil bu modül yollar
//   (disablePushState) — yol başına bir kez.
// ═══════════════════════════════════════════════════════════════

import { getMetaPixelId, isMetaPixelEnabled } from '@/lib/meta/config'
import { newMetaEventId, type MetaBrowserEventName, type MetaCustomData } from '@/lib/meta/events'
import { isMetaBrowserTrackingAllowed, isMetaSensitivePath } from '@/lib/meta/url'
import { hasMarketingConsentNow } from '@/lib/cookie-consent-storage'

export const META_PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js'

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: FbqFn
  loaded: boolean
  version: string
  disablePushState?: boolean
  allowDuplicatePageViews?: boolean
}

declare global {
  interface Window {
    fbq?: FbqFn
    _fbq?: FbqFn
  }
}

let installedPixelId: string | null = null
let lastPageViewPath: string | null = null
let revoked = false
let unloading = false

function currentPath(): string {
  return window.location.pathname
}

/** Şu an bu sayfada tarayıcıdan Meta olayı gönderilebilir mi? */
export function canTrackInBrowser(): boolean {
  if (typeof window === 'undefined') return false
  if (!isMetaPixelEnabled()) return false
  if (!hasMarketingConsentNow()) return false
  return isMetaBrowserTrackingAllowed(window.location.pathname, window.location.search)
}

export function isPixelInstalled(): boolean {
  return installedPixelId !== null
}

function install(pixelId: string): FbqFn {
  if (installedPixelId && window.fbq) return window.fbq

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as FbqFn
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  fbq.disablePushState = true
  fbq.allowDuplicatePageViews = true
  window.fbq = fbq
  window._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = META_PIXEL_SCRIPT_URL
  script.dataset.metaPixel = '1'
  document.head.appendChild(script)

  fbq('set', 'autoConfig', false, pixelId)
  fbq('consent', 'grant')
  fbq('init', pixelId)
  installedPixelId = pixelId
  return fbq
}

function ensurePixel(): FbqFn | null {
  const pixelId = getMetaPixelId()
  if (!pixelId) return null
  const fbq = install(pixelId)
  if (revoked) {
    fbq('consent', 'grant')
    revoked = false
  }
  return fbq
}

/** Geçerli yol için PageView (yol başına bir kez). */
export function trackPageView(): boolean {
  if (!canTrackInBrowser()) return false
  const path = currentPath()
  if (lastPageViewPath === path) return false
  const fbq = ensurePixel()
  if (!fbq) return false
  lastPageViewPath = path
  fbq('track', 'PageView', {}, { eventID: newMetaEventId('pv') })
  return true
}

/**
 * Standart olay. İzin/sayfa kapısı her çağrıda yeniden kontrol edilir.
 * Gönderildiyse true.
 */
export function trackBrowserEvent(
  name: Exclude<MetaBrowserEventName, 'PageView'>,
  data: MetaCustomData,
  eventId: string,
): boolean {
  if (!canTrackInBrowser()) return false
  const fbq = ensurePixel()
  if (!fbq) return false
  if (lastPageViewPath !== currentPath()) trackPageView()
  fbq('track', name, data, { eventID: eventId })
  return true
}

function expireCookie(name: string): void {
  const host = window.location.hostname
  const parts = host.split('.')
  const domains = new Set<string | null>([null, host, `.${host}`])
  for (let i = 1; i < parts.length - 1; i++) {
    const parent = parts.slice(i).join('.')
    domains.add(parent)
    domains.add(`.${parent}`)
  }
  for (const domain of domains) {
    document.cookie = `${name}=; Path=/; Max-Age=0${domain ? `; Domain=${domain}` : ''}`
  }
}

/** Ret / geri çekme: sonraki gönderimleri durdur, reklam çerezlerini sil. */
export function revokeBrowserTracking(): void {
  if (typeof window === 'undefined') return
  if (installedPixelId && window.fbq && !revoked) {
    try {
      window.fbq('consent', 'revoke')
    } catch {
      // sessiz
    }
    revoked = true
  }
  lastPageViewPath = null
  expireCookie('_fbp')
  expireCookie('_fbc')
}

/**
 * Pixel bu sayfa ömründe yüklendiyse ve kullanıcı hassas bir yola (ödeme,
 * hesap) geçtiyse true: form alanları otomatik eşleştirmeye açılmasın diye
 * sayfa betiksiz yeniden yüklenmeli.
 */
export function pixelMustUnloadFor(pathname: string): boolean {
  return installedPixelId !== null && isMetaSensitivePath(pathname)
}

/**
 * Betiksiz yeniden yükleme. reload() hemen durdurmaz; bu arada biten istekler
 * (ör. ödeme sayfası sepet doğrulaması) olay göndermesin diye bayrak kalkar.
 */
export function reloadWithoutPixel(): void {
  unloading = true
  window.location.reload()
}

/** Sayfa Pixel'i bırakmak için yenileniyor mu? (Bu sayfada olay gönderilmez.) */
export function isPixelUnloading(): boolean {
  return unloading
}

/** Yalnız testler için. */
export function __resetPixelClientForTests(): void {
  installedPixelId = null
  lastPageViewPath = null
  revoked = false
  unloading = false
}
