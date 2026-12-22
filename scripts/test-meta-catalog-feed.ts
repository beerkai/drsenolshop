// ═══════════════════════════════════════════════════════════════
// Meta katalog CSV — kaçış, fiyat biçimi, varyant bağlantısı
// ═══════════════════════════════════════════════════════════════

import assert from 'node:assert/strict'
import {
  buildMetaCatalogRowsForProduct,
  META_CATALOG_CSV_HEADERS,
} from '../src/lib/meta/catalog-feed'
import { csvCell } from '../src/lib/meta/csv-safe'
import type { ProductWithRelations, ProductVariant } from '../src/types'

const variant: ProductVariant = {
  id: 'b0000000-0000-4000-8000-000000000021',
  product_id: 'a0000000-0000-4000-8000-000000000002',
  label: '250 g',
  variant_type: 'size',
  variant_value: '250 g',
  price: 1500,
  discount_price: null,
  stock: 5,
  stock_quantity: 5,
  is_default: true,
  is_active: true,
  display_order: 1,
  weight_grams: 250,
} as ProductVariant

const product: ProductWithRelations = {
  id: 'a0000000-0000-4000-8000-000000000002',
  slug: 'matcha-blend',
  name: 'Matcha Blend',
  is_active: true,
  variants: [variant],
} as ProductWithRelations

const now = Date.parse('2026-12-22T12:00:00+03:00')
const rows = buildMetaCatalogRowsForProduct(product, now)
assert.equal(rows.length, 1)
assert.match(rows[0]!.link, /variant=b0000000-0000-4000-8000-000000000021/)
assert.match(rows[0]!.csv, /b0000000-0000-4000-8000-000000000021/)
assert.match(rows[0]!.csv, /\d+\.\d{2} TRY/)

assert.equal(csvCell('=1+1'), "'=1+1")
assert.equal(csvCell('normal'), 'normal')
assert.deepEqual([...META_CATALOG_CSV_HEADERS].includes('item_group_id'), true)

console.log('test-meta-catalog-feed: tüm kontroller geçti')