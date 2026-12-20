/* Yönetim PWA — /admin kapsamı. HTML ve API asla önbelleğe alınmaz. */

const CACHE = 'admin-static-v3'
const PRECACHE = [
  '/admin/icon-192.png?v=2',
  '/admin/icon-512.png?v=2',
  '/admin/apple-touch-icon.png?v=2',
  '/admin/manifest.webmanifest',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
    ).then(() => self.clients.claim()),
  )
})

function isStaticAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/admin/icon') ||
    url.pathname === '/admin/apple-touch-icon.png' ||
    url.pathname === '/admin/manifest.webmanifest'
  )
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(
          '<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bağlantı yok</title><body style="font-family:system-ui;padding:24px;background:#FDFBF6;color:#1A1916"><h1>Bağlantı yok</h1><p>Yönetim paneli için internet gerekir. Bağlantı gelince sayfayı yenileyin.</p></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
        ),
      ),
    )
    return
  }

  if (!isStaticAsset(url)) return

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request)
      const fetched = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone())
          return response
        })
        .catch(() => cached)
      return cached || fetched
    }),
  )
})
