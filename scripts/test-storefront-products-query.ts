/** npx tsx scripts/test-storefront-products-query.ts */
import { GOLDYLIUM_CATALOG_ROOT_SLUG } from '../src/lib/catalog-scope'
import { resolveStorefrontProductsQueryScope } from '../src/lib/storefront-products-query'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const dr = resolveStorefrontProductsQueryScope({ goldylium: false })
assert(
  dr.excludeCategorySubtreeRootSlug === GOLDYLIUM_CATALOG_ROOT_SLUG,
  'drsenol excludes kozmetik',
)
assert(dr.categorySubtreeRootSlug === undefined, 'drsenol default no subtree')

const glList = resolveStorefrontProductsQueryScope({ goldylium: true })
assert(
  glList.categorySubtreeRootSlug === GOLDYLIUM_CATALOG_ROOT_SLUG,
  'goldylium default scopes kozmetik',
)
assert(glList.excludeCategorySubtreeRootSlug === undefined, 'goldylium no exclude')

const glSearch = resolveStorefrontProductsQueryScope({
  goldylium: true,
  search: 'flame',
})
assert(
  glSearch.categorySubtreeRootSlug === GOLDYLIUM_CATALOG_ROOT_SLUG,
  'goldylium search still scopes kozmetik',
)

const glCat = resolveStorefrontProductsQueryScope({
  goldylium: true,
  categorySlug: 'kozmetik-kadin',
})
assert(glCat.categorySubtreeRootSlug === undefined, 'explicit category slug wins')

console.log('OK: storefront products query scope assertions passed')