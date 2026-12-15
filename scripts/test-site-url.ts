/** NEXT_PUBLIC_BRAND=goldylium NEXT_PUBLIC_SITE_URL=https://drsenol.shop npx tsx scripts/test-site-url.ts */
import { getSiteUrl, isDrSenolStorefrontHost } from '../src/lib/site-url'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

assert(isDrSenolStorefrontHost('https://drsenol.shop'), 'drsenol.shop host')
assert(isDrSenolStorefrontHost('https://www.drsenol.shop'), 'www.drsenol.shop')
assert(!isDrSenolStorefrontHost('https://goldylium.com'), 'goldylium not drsenol host')

const brand = process.env.NEXT_PUBLIC_BRAND
if (brand === 'goldylium') {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://drsenol.shop'
  const url = getSiteUrl()
  assert(url === 'https://goldylium.com', `goldylium ignores drsenol SITE_URL, got ${url}`)
}

console.log('OK: site-url assertions passed')