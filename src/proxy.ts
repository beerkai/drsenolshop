// ═══════════════════════════════════════════════════════════════
// Proxy — session refresh + admin route koruması + host izolasyonu
// ─ Next.js 16'da middleware → proxy oldu (dosya adı + export adı)
// ─ /admin ve /api/admin/* yalnızca ADMIN_HOSTS env'inde tanımlı
//   subdomain'lerden erişilebilir. Diğer host'lardan → ana sayfaya
//   redirect (HTML) veya 404 JSON (API).
// ─ /admin/giris, /api/admin/login ve /api/admin/logout hariç tüm
//   admin yolları için auth + admin_users whitelist.
// ─ Oturumsuz /api/admin/* 307 yerine 401 JSON döner; aksi halde
//   fetch yönlendirmeyi izleyip HTML'i JSON sanır.
// ─ i18n: /admin ve /api dışındaki tüm path'ler next-intl middleware'i
//   üzerinden geçer — TR prefix'siz (/koleksiyon → içeride /tr/koleksiyon'a
//   rewrite), EN /en/* prefix'li. Admin/API next-intl'e hiç girmez, her
//   zaman TR (ayrı root layout, bkz. src/app/admin/layout.tsx).
// ═══════════════════════════════════════════════════════════════

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { findAdminByEmailFallback, isActiveAdmin } from '@/lib/admin-whitelist'
import { getSiteUrl } from '@/lib/site-url'
import { routing } from '@/i18n/routing'
import { turkishPathForHiddenEnglish } from '@/lib/i18n/english-storefront'

const intlMiddleware = createIntlMiddleware(routing)

/** ADMIN_HOSTS env'inden virgüllü liste — undefined ise kısıt yok (dev için) */
function getAdminHosts(): Set<string> | null {
  const raw = process.env.ADMIN_HOSTS?.trim()
  if (!raw) return null
  const set = new Set(
    raw
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean)
  )
  return set.size > 0 ? set : null
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/')
}

function isAdminApi(pathname: string): boolean {
  return pathname === '/api/admin' || pathname.startsWith('/api/admin/')
}

/** Giriş formu bu yolları oturumsuz çağırır — yönlendirme rotayı hiç çalıştırmaz. */
function isAdminAuthExempt(pathname: string): boolean {
  return pathname === '/admin/giris' ||
    pathname === '/admin/manifest.webmanifest' ||
    pathname === '/api/admin/login' ||
    pathname === '/api/admin/logout'
}

/**
 * app/ true root'ta yaşayan, [locale] dışı özel dosyalar — next-intl
 * middleware'ine hiç girmemeli, aksi halde /tr/sitemap.xml gibi olmayan
 * bir path'e rewrite edilip 404'e düşerler (sitemap.xml, robots.txt gibi
 * uzantılar proxy matcher'ının resim-uzantısı muafiyetine girmiyor).
 */
function isLocaleExemptRootFile(pathname: string): boolean {
  return pathname === '/sitemap.xml' ||
    pathname === '/robots.txt' ||
    pathname === '/feed.xml' ||
    pathname === '/blog/rss.xml' ||
    pathname === '/admin-sw.js' ||
    pathname === '/sw-reset' ||
    pathname === '/dev/brand-ui' ||
    pathname.startsWith('/dev/')
}

function isHostAllowedForAdmin(host: string, allowed: Set<string> | null): boolean {
  if (!allowed) return true // env yoksa kısıt yok
  return allowed.has(host.toLowerCase())
}

/** lab.drsenol.shop gibi admin host'larda mağaza + genel API serve edilmez */
function isAdminOnlyHostExempt(pathname: string): boolean {
  if (isAdminPath(pathname)) return true
  if (pathname.startsWith('/_next/')) return true
  if (pathname === '/icon.svg' || pathname === '/favicon.ico') return true
  if (pathname === '/admin-sw.js') return true
  if (pathname === '/sw-reset') return true
  if (pathname === '/admin/manifest.webmanifest') return true
  return false
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  const adminHosts = getAdminHosts()
  const host = (request.headers.get('host') ?? '').toLowerCase()
  const bareHost = host.split(':')[0] ?? ''

  // Eski vitrin alan adları tek kanonik origin'e (drsenol.shop) gider.
  const aliasHosts = new Set([
    'drsenolnaturalhoney.shop',
    'www.drsenolnaturalhoney.shop',
    'www.drsenol.shop',
  ])
  if (aliasHosts.has(bareHost)) {
    const dest = new URL(pathname + request.nextUrl.search, getSiteUrl())
    return NextResponse.redirect(dest, 308)
  }

  // drsenol: /en ve bozuk /en/en, /tr/en yığınları tek 308 ile Türkçe yola.
  const hiddenEnglish = turkishPathForHiddenEnglish(pathname)
  if (hiddenEnglish) {
    const dest = request.nextUrl.clone()
    dest.pathname = hiddenEnglish
    const redirect = NextResponse.redirect(dest, 308)
    redirect.cookies.set('NEXT_LOCALE', 'tr', { path: '/', maxAge: 60 * 60 * 24 * 365 })
    return redirect
  }

  // ── 0) ADMIN-ONLY HOST → mağaza canonical site'a (drsenol.shop) ─
  // ADMIN_HOSTS'ta tanımlı host'ta /admin dışı istekler vitrine gitmesin
  if (adminHosts && isHostAllowedForAdmin(host, adminHosts) && !isAdminOnlyHostExempt(pathname)) {
    const dest = new URL(pathname + request.nextUrl.search, `${getSiteUrl()}/`)
    return NextResponse.redirect(dest, 308)
  }

  // ── 1) HOST İZOLASYONU ─────────────────────────────────────────
  // /admin ve /api/admin/* yalnızca ADMIN_HOSTS'taki host'lardan
  if (isAdminPath(pathname) && !isHostAllowedForAdmin(host, adminHosts)) {
    // API çağrısı → 404 JSON (sızdırma yapma)
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    // HTML sayfa → ana sayfaya redirect (sessizce yönlendir)
    const home = request.nextUrl.clone()
    home.pathname = '/'
    home.search = ''
    return NextResponse.redirect(home)
  }

  const skipsLocaleRouting = isAdminPath(pathname) || pathname.startsWith('/api/') || isLocaleExemptRootFile(pathname)

  // ── 2) SUPABASE SESSION REFRESH ────────────────────────────────
  // Cookie yazımları `request`e uygulanır; nihai response'a (i18n
  // rewrite/redirect kararından SONRA) tek seferde taşınır — next-intl'in
  // rewrite hedefini bir NextResponse.next({request}) ile ezmemek için.
  const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  let pendingCookies: { name: string; value: string; options?: Parameters<NextResponse['cookies']['set']>[2] }[] = []
  let user: { email?: string | null } | null = null

  // Anonim vitrin isteğinde Supabase getUser() çağrılmaz. Workers ücretsiz
  // planda her sayfa görüntüleme bir alt istek ve CPU harcamasın.
  const needsSession =
    isAdminPath(pathname) ||
    pathname === '/admin/giris' ||
    request.cookies.getAll().some((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('auth-token'))

  if (supaUrl && anonKey && needsSession) {
    const supabase = createServerClient(supaUrl, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          pendingCookies = cookiesToSet
        },
      },
    })

    const { data } = await supabase.auth.getUser()
    user = data.user

    // ── 3) ADMIN AUTH KORUMASI ─────────────────────────────────────
    // isAdminPath (tam '/admin' veya '/admin/...') kullan — gevşek
    // startsWith('/admin') /admin-sw.js gibi dosyaları da yakalayıp
    // service worker kaydını 307'ye düşürüyordu.
    // login/logout muaf: POST'u giriş sayfasına 307'lemek fetch'in
    // HTML alıp "Sunucuya bağlanılamadı" demesine yol açıyordu.
    if (isAdminPath(pathname) && !isAdminAuthExempt(pathname)) {
      if (!user?.email) {
        if (isAdminApi(pathname)) {
          return NextResponse.json({ ok: false, message: 'Oturum gerekli.' }, { status: 401 })
        }
        const loginUrl = request.nextUrl.clone()
        loginUrl.pathname = '/admin/giris'
        loginUrl.searchParams.set('next', pathname)
        return NextResponse.redirect(loginUrl)
      }

      const admin = await findAdminByEmailFallback(user.email, supabase)

      if (!isActiveAdmin(admin)) {
        if (isAdminApi(pathname)) {
          return NextResponse.json(
            { ok: false, message: 'Bu hesap admin yetkisine sahip değil.' },
            { status: 403 },
          )
        }
        const loginUrl = request.nextUrl.clone()
        loginUrl.pathname = '/admin/giris'
        loginUrl.searchParams.set('error', 'yetki_yok')
        return NextResponse.redirect(loginUrl)
      }
    }

    // ── 4) GİRİŞ SAYFASINDA YETKİLİ KULLANICI → PANO ────────────────
    if (pathname === '/admin/giris' && user?.email) {
      const admin = await findAdminByEmailFallback(user.email, supabase)
      if (isActiveAdmin(admin)) {
        const dashUrl = request.nextUrl.clone()
        dashUrl.pathname = '/admin'
        dashUrl.search = ''
        return NextResponse.redirect(dashUrl)
      }
    }
  }

  // ── 5) i18n ROUTING (yalnızca admin/API dışı) ──────────────────
  const response = skipsLocaleRouting ? NextResponse.next({ request }) : intlMiddleware(request)

  pendingCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))

  if (!pathname.startsWith('/api/') && !pathname.startsWith('/admin') && !pathname.startsWith('/_next')) {
    // HTML canonical TR (prefix'siz). /en/* için Link başlığı da aynı adresi
    // göstermeli; aksi halde rel=canonical çakışır.
    let canonicalPath = pathname
    if (canonicalPath === '/en') canonicalPath = '/'
    else if (canonicalPath.startsWith('/en/')) canonicalPath = canonicalPath.slice(3)
    if (canonicalPath === '/') canonicalPath = ''
    response.headers.set('Link', `<${getSiteUrl()}${canonicalPath}>; rel="canonical"`)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf)$).*)',
  ],
}
