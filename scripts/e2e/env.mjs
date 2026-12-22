// ═══════════════════════════════════════════════════════════════
// Yerel E2E ortamı — sahte anahtarlar, yerel uç noktalar.
// Gerçek Supabase/PayTR/Meta anahtarı İÇERMEZ.
//   node scripts/e2e/env.mjs            → .env satırları (build/start için)
//   node scripts/e2e/env.mjs --postgrest → PostgREST yapılandırması
// ═══════════════════════════════════════════════════════════════

import { createHmac } from 'node:crypto'

export const E2E_JWT_SECRET = 'e2e-local-jwt-secret-not-a-real-key-000000'

function b64url(input) {
  return Buffer.from(input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
}

export function signJwt(payload, secret = E2E_JWT_SECRET) {
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = b64url(JSON.stringify(payload))
  const sig = createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url')
  return `${head}.${body}.${sig}`
}

const exp = Math.floor(Date.parse('2030-01-01') / 1000)

export const E2E_PORT = Number(process.env.E2E_PORT || 3100)
export const E2E_ORIGIN = `http://127.0.0.1:${E2E_PORT}`

export const PAYTR_TEST = { merchantId: '999999', merchantKey: 'e2eLocalMerchantKey', merchantSalt: 'e2eLocalMerchantSalt' }

export function e2eEnv() {
  return {
    NEXT_PUBLIC_SITE_URL: E2E_ORIGIN,
    NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: signJwt({ role: 'anon', iss: 'e2e', exp }),
    SUPABASE_SERVICE_ROLE_KEY: signJwt({ role: 'service_role', iss: 'e2e', exp }),
    NEXT_PUBLIC_META_PIXEL_ID: '1484132159236188',
    NEXT_PUBLIC_META_PIXEL_ENABLED: '1',
    META_CAPI_ENABLED: '1',
    META_CAPI_ACCESS_TOKEN: 'e2e-dummy-token-not-real',
    META_GRAPH_API_BASE_URL: 'http://127.0.0.1:4010',
    PAYTR_MERCHANT_ID: PAYTR_TEST.merchantId,
    PAYTR_MERCHANT_KEY: PAYTR_TEST.merchantKey,
    PAYTR_MERCHANT_SALT: PAYTR_TEST.merchantSalt,
    PAYTR_TEST_MODE: '1',
    CRON_SECRET: 'e2e-cron-secret',
    DISABLE_SENTRY: '1',
    NEXT_TELEMETRY_DISABLED: '1',
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  if (process.argv.includes('--postgrest')) {
    console.log(
      [
        `db-uri = "postgres://authenticator:authpass@127.0.0.1:5432/drsenol_e2e"`,
        `db-schemas = "public"`,
        `db-anon-role = "anon"`,
        `jwt-secret = "${E2E_JWT_SECRET}"`,
        `server-port = 3001`,
        `server-host = "127.0.0.1"`,
      ].join('\n'),
    )
  } else {
    for (const [k, v] of Object.entries(e2eEnv())) console.log(`${k}=${v}`)
  }
}
