// ═══════════════════════════════════════════════════════════════
// Tanışma paketleri vitrin kaydı
// ─ Veritabanı satırı yoksa kod kataloğu gösterilir
// ─ Satır varsa kimlik ve fiyat oradan, görsel ve ad onaylı metinden
// ─ Stok, bileşenlerin 355 g varyantından okunur
// ═══════════════════════════════════════════════════════════════

import { applyBrandFilter } from '@/lib/brand'
import {
  INTRO_CATEGORY_ID,
  INTRO_CATEGORY_NAME,
  INTRO_CATEGORY_SLUG,
  INTRO_PACK_LABEL,
  INTRO_PACKAGES,
  getIntroPackage,
  introComponentSlugs,
  introPackageGalleryUrls,
  isIntroPackageId,
  isIntroPackageSlug,
  type IntroPackageDefinition,
} from '@/lib/intro-packages'
import {
  PREVIEW_COMPONENT_STOCK,
  sellableIntroPackageQuantity,
} from '@/lib/intro-package-stock'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { filterAndRankProductsBySearch } from '@/lib/turkish-search'
import {
  getVariantStock,
  variantSizeGrams,
  type Category,
  type ProductVariant,
  type ProductWithRelations,
} from '@/types'

export type IntroListOptions = {
  categorySlug?: string
  categorySubtreeRootSlug?: string
  isFeatured?: boolean
  isNew?: boolean
  inStockOnly?: boolean
  limit?: number
  offset?: number
  search?: string
}

const CATEGORY: Category = {
  id: INTRO_CATEGORY_ID,
  slug: INTRO_CATEGORY_SLUG,
  brand: 'drsenol',
  name: INTRO_CATEGORY_NAME,
  description:
    'Üç adet 355 g kavanoz, 1.065 g net. Altın petek desenli siyah kutu pakete dahildir.',
  parent_id: null,
  display_order: 40,
  image_url: null,
  is_active: true,
  meta_title: INTRO_CATEGORY_NAME,
  meta_description:
    'Klasik Tanışma Paketi ve Dağ ve Orman Tanışma Paketi. Her biri 3 × 355 g, siyah özel kutuda.',
  created_at: '2026-12-16T00:00:00.000Z',
  updated_at: null,
}

export function shouldListIntroPackages(options: IntroListOptions): boolean {
  if (options.isFeatured || options.isNew) return false
  if (options.categorySubtreeRootSlug) return false
  if (options.categorySlug && options.categorySlug !== INTRO_CATEGORY_SLUG) return false
  return true
}

export async function load355StockMap(): Promise<Record<string, number>> {
  const slugs = introComponentSlugs()
  const stock: Record<string, number> = {}
  for (const slug of slugs) stock[slug] = 0

  if (!isSupabaseConfigured()) {
    for (const slug of slugs) stock[slug] = PREVIEW_COMPONENT_STOCK
    return stock
  }

  let query = getSupabase()
    .from('products')
    .select(
      'slug, variants:product_variants(label, variant_value, weight_grams, volume_ml, sku, stock_quantity, stock, is_active)',
    )
    .in('slug', slugs)
    .eq('is_active', true)
  query = applyBrandFilter(query, { scope: 'storefront' })

  const { data, error } = await query
  if (error || !data) {
    console.error('[intro-packages] 355 g stok okunamadı:', error?.message)
    return stock
  }

  for (const row of data as Array<{ slug: string; variants?: ProductVariant[] | null }>) {
    const variants = row.variants ?? []
    const jar = variants.find(
      (variant) => variant.is_active !== false && variantSizeGrams(variant) === 355,
    )
    stock[row.slug] = jar ? getVariantStock(jar) : 0
  }
  return stock
}

function buildCatalogProduct(
  pkg: IntroPackageDefinition,
  stock355: Record<string, number>,
): ProductWithRelations {
  const sellable = sellableIntroPackageQuantity(pkg, stock355)
  const images = introPackageGalleryUrls(pkg, 1200)
  const variant: ProductVariant = {
    id: pkg.variantId,
    product_id: pkg.id,
    ikas_variant_id: null,
    variant_type: 'Paket',
    variant_value: INTRO_PACK_LABEL,
    price: pkg.listPrice,
    discount_price: null,
    stock: sellable,
    sku: pkg.sku,
    label: INTRO_PACK_LABEL,
    compare_price: null,
    weight_grams: pkg.netGrams,
    volume_ml: null,
    stock_quantity: sellable,
    is_default: true,
    is_active: true,
    display_order: 0,
    images,
    created_at: '2026-12-16T00:00:00.000Z',
    updated_at: null,
  }

  return {
    id: pkg.id,
    slug: pkg.slug,
    name: pkg.name,
    ikas_id: null,
    description: pkg.description,
    metadata_title: pkg.name,
    metadata_description: pkg.description,
    is_active: true,
    is_featured: false,
    badge: null,
    default_variant_label: INTRO_PACK_LABEL,
    compare_price: null,
    category_id: INTRO_CATEGORY_ID,
    images,
    brand: 'drsenol',
    short_desc: pkg.description,
    long_desc: pkg.description,
    base_price: pkg.listPrice,
    tax_rate: 1,
    sku: pkg.sku,
    barcode: null,
    weight_grams: pkg.netGrams,
    image_url: images[0] ?? null,
    is_new: false,
    stock_quantity: sellable,
    low_stock_threshold: null,
    lab_report_url: null,
    lot_number: null,
    harvest_date: null,
    origin_location: 'Saitabat / Bursa',
    certifications: null,
    lab_values: null,
    // Müşteri etiketi değil. Arama ad ve slug kullanır; ürün sayfası tags'i
    // "Ürün Hakkında" altında basar. İç işaret burada durursa TANİSMA-PAKETİ görünür.
    tags: null,
    meta_title: pkg.name,
    meta_description: pkg.description,
    view_count: 0,
    sale_count: 0,
    limited_batch_label: null,
    display_order: pkg.slug === 'klasik-tanisma-paketi' ? 1 : 2,
    harvest_sort_order: null,
    featured_sort_order: null,
    created_at: '2026-12-16T00:00:00.000Z',
    updated_at: null,
    variants: [variant],
    default_variant: variant,
    category: CATEGORY,
  }
}

export async function introOnlyProductResult(
  options: IntroListOptions,
): Promise<{ products: ProductWithRelations[]; total: number }> {
  let products = await listIntroStorefrontProducts()
  if (options.inStockOnly) {
    products = products.filter((product) => (product.stock_quantity ?? 0) > 0)
  }
  if (options.search) {
    products = filterAndRankProductsBySearch(products, options.search)
  }
  const offset = options.offset ?? 0
  const limit = options.limit ?? products.length
  return { products: products.slice(offset, offset + limit), total: products.length }
}

/**
 * Tanışma paketinin kendi stok kolonu boş olabilir. Kategori sayfasının
 * stok filtresi bu durumda null dönerse çağıran normal ürün kuralını kullanır.
 * true/false yalnız bu paketler içindir ve 355 g bileşen stoğuna bakar.
 */
export function introPackageInStockFromComponents(
  slug: string | null | undefined,
  stock355: Record<string, number>,
): boolean | null {
  const pkg = getIntroPackage(slug)
  if (!pkg) return null
  return sellableIntroPackageQuantity(pkg, stock355) > 0
}

export async function listIntroStorefrontProducts(): Promise<ProductWithRelations[]> {
  const stock = await load355StockMap()
  return INTRO_PACKAGES.map((pkg) => buildCatalogProduct(pkg, stock))
}

export async function getIntroStorefrontProduct(slug: string): Promise<ProductWithRelations | null> {
  if (!isIntroPackageSlug(slug)) return null
  const products = await listIntroStorefrontProducts()
  return products.find((product) => product.slug === slug.trim().toLowerCase()) ?? null
}

function finitePrice(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

/** Veritabanı satırının fiyatını ve kimliğini korur; ad, metin ve siyah kutu görseli onaylıdır. */
export function presentIntroProduct(
  product: ProductWithRelations,
  stock355: Record<string, number>,
): ProductWithRelations {
  const pkg = getIntroPackage(product.slug)
  if (!pkg) return product
  const catalog = buildCatalogProduct(pkg, stock355)
  const dbVariant = (product.variants ?? []).find((variant) => variant.is_active !== false) ?? null
  const dbPrice = finitePrice(dbVariant?.price)
  const price = dbPrice !== null && dbPrice > 0 ? dbPrice : pkg.listPrice
  const discount = finitePrice(dbVariant?.discount_price)
  const variant: ProductVariant = {
    ...catalog.variants![0]!,
    id: dbVariant?.id ?? catalog.variants![0]!.id,
    product_id: product.id,
    price,
    discount_price: discount,
  }
  const tax = finitePrice(product.tax_rate)

  return {
    ...catalog,
    id: product.id,
    tax_rate: tax === null ? catalog.tax_rate : tax,
    is_active: product.is_active,
    category_id: product.category_id ?? catalog.category_id,
    category: product.category?.slug ? product.category : catalog.category,
    tags: product.tags ?? null,
    variants: [variant],
    default_variant: variant,
  }
}

export async function presentIntroProducts(
  products: ProductWithRelations[],
): Promise<ProductWithRelations[]> {
  if (!products.some((product) => isIntroPackageSlug(product.slug))) return products
  const stock = await load355StockMap()
  return products.map((product) =>
    isIntroPackageSlug(product.slug) ? presentIntroProduct(product, stock) : product,
  )
}

async function introSlugsInDatabase(): Promise<Set<string>> {
  if (!isSupabaseConfigured()) return new Set()
  let query = getSupabase().from('products').select('slug').in('slug', INTRO_PACKAGES.map((pkg) => pkg.slug))
  query = applyBrandFilter(query, { scope: 'storefront' })
  const { data, error } = await query
  if (error || !data) return new Set()
  return new Set((data as Array<{ slug: string }>).map((row) => row.slug))
}

export async function mergeIntroIntoProductList(
  products: ProductWithRelations[],
  total: number,
  options: IntroListOptions,
): Promise<{ products: ProductWithRelations[]; total: number }> {
  const presented = await presentIntroProducts(products)
  if (!shouldListIntroPackages(options)) {
    return { products: presented, total }
  }

  const known = await introSlugsInDatabase()
  const onPage = new Set(presented.map((product) => product.slug))
  const catalog = await listIntroStorefrontProducts()
  let missing = catalog.filter((product) => !known.has(product.slug) && !onPage.has(product.slug))
  if (options.inStockOnly) {
    missing = missing.filter((product) => (product.stock_quantity ?? 0) > 0)
  }

  const offset = options.offset ?? 0
  const limit = options.limit ?? presented.length + missing.length
  const extra = missing.length
  if (offset > 0) {
    return { products: presented, total: total + extra }
  }
  return {
    products: [...missing, ...presented].slice(0, limit),
    total: total + extra,
  }
}

export async function introProductsForMissingIds(
  ids: string[],
  already: ProductWithRelations[],
): Promise<ProductWithRelations[]> {
  const have = new Set(already.map((product) => product.id))
  const wanted = ids.filter((id) => !have.has(id) && isIntroPackageId(id))
  if (wanted.length === 0) return []
  const catalog = await listIntroStorefrontProducts()
  return catalog.filter((product) => wanted.includes(product.id))
}
