// ═══════════════════════════════════════════════════════════════
// Yerel E2E servisleri — DIŞARIYA HİÇBİR İSTEK YAPMAZ
// ─ :54321  Supabase benzeri ağ geçidi → /rest/v1 → yerel PostgREST (:3001)
// ─ :4010   Taklit Meta Graph API (Conversions API olaylarını kaydeder)
//           GET  /__events        kaydedilen olaylar
//           POST /__reset         sıfırla
//           POST /__fail?n=2      sonraki n isteğe 503
// Kullanım: node scripts/e2e/services.mjs
// ═══════════════════════════════════════════════════════════════

import http from 'node:http'

const POSTGREST = { host: '127.0.0.1', port: Number(process.env.POSTGREST_PORT || 3001) }
const GATEWAY_PORT = Number(process.env.GATEWAY_PORT || 54321)
const META_PORT = Number(process.env.META_PORT || 4010)

// ─── Supabase ağ geçidi ──────────────────────────────────────────
http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://local')
    if (url.pathname.startsWith('/rest/v1')) {
      const path = url.pathname.slice('/rest/v1'.length) || '/'
      const headers = { ...req.headers, host: `${POSTGREST.host}:${POSTGREST.port}` }
      const upstream = http.request(
        { ...POSTGREST, method: req.method, path: path + url.search, headers },
        (up) => {
          res.writeHead(up.statusCode || 502, up.headers)
          up.pipe(res)
        },
      )
      upstream.on('error', (err) => {
        res.writeHead(502, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ message: err.message }))
      })
      req.pipe(upstream)
      return
    }
    if (url.pathname.startsWith('/auth/v1')) {
      res.writeHead(401, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ code: 401, msg: 'no session (e2e)' }))
      return
    }
    res.writeHead(404, { 'content-type': 'application/json' })
    res.end('{"message":"not found (e2e gateway)"}')
  })
  .listen(GATEWAY_PORT, '127.0.0.1', () => console.log(`[e2e] gateway :${GATEWAY_PORT} → postgrest :${POSTGREST.port}`))

// ─── Taklit Meta Graph API ───────────────────────────────────────
const state = { events: [], requests: 0, failNext: 0, tokenInUrl: 0 }

function readBody(req) {
  return new Promise((resolve) => {
    let data = ''
    req.on('data', (c) => (data += c))
    req.on('end', () => resolve(data))
  })
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://local')
    const json = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    if (url.pathname === '/__events') return json(200, state)
    if (url.pathname === '/__reset') {
      state.events = []
      state.requests = 0
      state.failNext = 0
      state.tokenInUrl = 0
      return json(200, { ok: true })
    }
    if (url.pathname === '/__fail') {
      state.failNext = Number(url.searchParams.get('n') || 1)
      return json(200, { ok: true, failNext: state.failNext })
    }
    const m = url.pathname.match(/^\/v\d+\.\d\/(\d+)\/events$/)
    if (req.method === 'POST' && m) {
      state.requests++
      if (url.search.includes('access_token')) state.tokenInUrl++
      const body = JSON.parse((await readBody(req)) || '{}')
      if (state.failNext > 0) {
        state.failNext--
        return json(503, { error: { message: 'Service temporarily unavailable (e2e)', code: 2 } })
      }
      if (!body.access_token) return json(400, { error: { message: 'missing access_token', code: 190 } })
      for (const ev of body.data || []) {
        state.events.push({ pixelId: m[1], test_event_code: body.test_event_code ?? null, ...ev })
      }
      return json(200, { events_received: (body.data || []).length, fbtrace_id: 'e2e' })
    }
    json(404, { error: { message: 'unknown (e2e meta mock)' } })
  })
  .listen(META_PORT, '127.0.0.1', () => console.log(`[e2e] meta mock :${META_PORT}`))
