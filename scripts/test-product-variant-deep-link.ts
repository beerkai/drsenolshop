// ═══════════════════════════════════════════════════════════════
// Varyant derin bağlantı + kampanya fiyatı (Kestane 850 g senaryosu)
// ═══════════════════════════════════════════════════════════════

import assert from 'node:assert/strict'
import {
  readVariantIdFromSearchParams,
  resolveInitialVariantId,
} from '../src/lib/product-variant-deep-link'
import { getVariantPrice, type ProductVariant } from '../src/types'
import { formatPrice } from '../src/lib/format'

const KESTANE_850 = '1be79887-99b8-4698-abfd-e43bbea81920'
const KESTANE_355 = '00000000-0000-4000-8000-000000000355'

const variants: ProductVariant[] = [
  {
    id: KESTANE_355,
    product_id: 'p1',
    label: '355 g',
    variant_type: 'size',
    variant_value: '355 g',
    price: 2000,
    discount_price: null,
    stock: 10,
    stock_quantity: 10,
    is_default: true,
    is_active: true,
    display_order: 1,
    weight_grams: 355,
  } as ProductVariant,
  {
    id: KESTANE_850,
    product_id: 'p1',
    label: '850 g',
    variant_type: 'size',
    variant_value: '850 g',
    price: 3900,
    discount_price: null,
    stock: 10,
    stock_quantity: 10,
    is_default: false,
    is_active: true,
    display_order: 2,
    weight_grams: 850,
  } as ProductVariant,
]

assert.equal(readVariantIdFromSearchParams({ variant: KESTANE_850 }), KESTANE_850.toLowerCase())
assert.equal(readVariantIdFromSearchParams({ vid: KESTANE_850 }), KESTANE_850.toLowerCase())
assert.equal(readVariantIdFromSearchParams({ variant: 'not-a-uuid' }), null)
assert.equal(resolveInitialVariantId(variants, KESTANE_850), KESTANE_850)
assert.equal(resolveInitialVariantId(variants, 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'), KESTANE_355)

const now = Date.parse('2026-12-22T12:00:00+03:00')
const quote850 = getVariantPrice(variants[1]!, now, 'kestane-bali')
const quote355 = getVariantPrice(variants[0]!, now, 'kestane-bali')
assert.equal(quote850.current, 2730, `850g kampanya fiyatı 2730 olmalı, gelen: ${quote850.current}`)
assert.equal(quote355.current, 1400, `355g kampanya fiyatı 1400 olmalı, gelen: ${quote355.current}`)
assert.equal(formatPrice(quote850.current), '2.730 TL')

console.log('test-product-variant-deep-link: tüm kontroller geçti')