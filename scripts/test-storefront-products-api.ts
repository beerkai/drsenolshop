/** npx tsx scripts/test-storefront-products-api.ts */
import {
  GOLDYLIUM_CATEGORY_SLUGS_FALLBACK,
  unionStorefrontHiddenCategorySlugs,
} from '../src/lib/goldylium-storefront-exit'
import { evaluateStorefrontProductsApiQuerySync } from '../src/lib/storefront-products-api'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const hidden = unionStorefrontHiddenCategorySlugs([...GOLDYLIUM_CATEGORY_SLUGS_FALLBACK])
const known = new Set([
  'kozmetik',
  'kozmetik-kadin',
  'kozmetik-erkek',
  'kozmetik-unisex',
  'signature',
  'ari-urunleri-bal',
])

assert(
  evaluateStorefrontProductsApiQuerySync(undefined, 'kozmetik-kadin', hidden, known) === 'return_empty',
  'categoryTree=kozmetik-kadin → empty',
)
assert(
  evaluateStorefrontProductsApiQuerySync(undefined, 'kozmetik', hidden, known) === 'return_empty',
  'categoryTree=kozmetik → empty',
)
assert(
  evaluateStorefrontProductsApiQuerySync('kozmetik-kadin-parfumleri', undefined, hidden, known) ===
    'return_empty',
  'legacy category slug in hidden set → empty (not unfiltered)',
)
assert(
  evaluateStorefrontProductsApiQuerySync('totally-unknown-slug', undefined, hidden, known) ===
    'return_empty',
  'unknown category slug → empty',
)
assert(
  evaluateStorefrontProductsApiQuerySync('signature', undefined, hidden, known) === 'proceed',
  'valid honey category → proceed',
)
assert(
  evaluateStorefrontProductsApiQuerySync(undefined, undefined, hidden, known) === 'proceed',
  'no category params → proceed',
)

assert(hidden.has('kozmetik-kadin-parfumleri'), 'legacy slug in hidden union')

console.log('OK: storefront products API gate assertions passed')