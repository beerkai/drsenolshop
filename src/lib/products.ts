// ═══════════════════════════════════════════════════════════════
// Ürün veri çekme yardımcıları
// Server Component ve Route Handler içinde kullanıma uygundur
// ═══════════════════════════════════════════════════════════════

import { getSupabase, isSupabaseConfigured } from './supabase'
import { getGoldyliumCategoryIds, GOLDYLIUM_CATALOG_ROOT_SLUG } from '@/lib/goldylium-catalog'
import {
  applyBrandFilter,
  cartProductSelect,
  CART_VARIANTS_MULTILINE,
  isBrandDbFilterEnabled,
  legacyGoldyliumCatalogScope,
  getBrand,
} from '@/lib/brand'
import { isBrandId } from '@/lib/brand/types'
import { getBundleComponentRefs } from '@/lib/bundle-composition'
import { resolveBundleSeparatePurchaseTotals } from '@/lib/bundle-savings'
import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server'
import { filterAndRankProductsBySearch } from '@/lib/turkish-search'
import { isBundleProductSlug } from '@/lib/seasonal-config'
import { INTRO_CATEGORY_SLUG, isIntroPackageSlug } from '@/lib/intro-packages'
import {
  getIntroStorefrontProduct,
  introOnlyProductResult,
  introPackageInStockFromComponents,
  listIntroStorefrontProducts,
  load355StockMap,
  introProductsForMissingIds,
  mergeIntroIntoProductList,
  presentIntroProducts,
  shouldListIntroPackages,
} from '@/lib/intro-package-catalog'
import {
  findDefaultVariant,
  type Category,
  type Product,
  type ProductVariant,
  type ProductWithRelations,
} from '@/types'

/** Join sonrası ham satır tipi (PostgREST gömülü ilişkiler) */
type ProductQueryResult = Product & {
  variants?: ProductVariant[] | null
  category?: Category | null
}

/** NUMERIC / string → güvenli number (çökmez) */
function coerceFiniteNumber(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

/** Geçersiz sayı → null (tip güvenliği) */
function numOrNull(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

/** Satır içindeki fiyat ve sayı alanlarını normalize et */
function normalizeVariant(v: ProductVariant): ProductVariant {
  const dp = numOrNull(v.discount_price)
  const cp = numOrNull(v.compare_price)
  const imagesRaw = (v as ProductVariant & { images?: string[] | null }).images
  const images =
    imagesRaw === null || imagesRaw === undefined
      ? null
      : imagesRaw.map((u) => String(u).trim()).filter(Boolean)
  return {
    ...v,
    price: coerceFiniteNumber(v.price, 0),
    discount_price: dp,
    compare_price: cp,
    images: images && images.length > 0 ? images : null,
    stock:
      v.stock === null || v.stock === undefined
        ? null
        : coerceFiniteNumber(v.stock, 0),
    stock_quantity:
      v.stock_quantity === null || v.stock_quantity === undefined
        ? null
        : coerceFiniteNumber(v.stock_quantity, 0),
    display_order:
      v.display_order === null || v.display_order === undefined
        ? null
        : coerceFiniteNumber(v.display_order, 0),
    weight_grams:
      v.weight_grams === null || v.weight_grams === undefined
        ? null
        : coerceFiniteNumber(v.weight_grams, 0),
    volume_ml:
      v.volume_ml === null || v.volume_ml === undefined
        ? null
        : coerceFiniteNumber(v.volume_ml, 0),
  }
}

function normalizeProductRow(p: Product): Product {
  return {
    ...p,
    base_price: numOrNull(p.base_price),
    compare_price: numOrNull(p.compare_price),
    tax_rate:
      p.tax_rate === null || p.tax_rate === undefined
        ? null
        : coerceFiniteNumber(p.tax_rate, 0),
    stock_quantity:
      p.stock_quantity === null || p.stock_quantity === undefined
        ? null
        : coerceFiniteNumber(p.stock_quantity, 0),
    low_stock_threshold:
      p.low_stock_threshold === null || p.low_stock_threshold === undefined
        ? null
        : coerceFiniteNumber(p.low_stock_threshold, 0),
    weight_grams:
      p.weight_grams === null || p.weight_grams === undefined
        ? null
        : coerceFiniteNumber(p.weight_grams, 0),
    view_count:
      p.view_count === null || p.view_count === undefined
        ? null
        : coerceFiniteNumber(p.view_count, 0),
    sale_count:
      p.sale_count === null || p.sale_count === undefined
        ? null
        : coerceFiniteNumber(p.sale_count, 0),
  }
}

// ───────────────────────────────────────────────────────────────
// Anasayfa öne çıkan ürünler
// ───────────────────────────────────────────────────────────────

export async function getFeaturedProducts(limit = 6): Promise<ProductWithRelations[]> {
  const { products } = await getProducts({
    isFeatured: true,
    isActive: true,
    limit,
    orderBy: 'newest',
  })
  return products
}

// ───────────────────────────────────────────────────────────────
// getProducts — Filtrelenmiş ürün listesi + toplam sayım
// ───────────────────────────────────────────────────────────────

export interface GetProductsOptions {
  categorySlug?: string
  /** Üst kategori + altları (ör. kozmetik → tüm parfümler) */
  categorySubtreeRootSlug?: string
  /** Ana koleksiyon "Tümü" — bu ağacı hariç tut (arama ile birlikte kullanılmaz) */
  excludeCategorySubtreeRootSlug?: string
  isActive?: boolean
  isFeatured?: boolean
  isNew?: boolean
  inStockOnly?: boolean
  limit?: number
  offset?: number
  orderBy?: 'newest' | 'oldest' | 'name' | 'popular' | 'price_asc' | 'price_desc'
  search?: string
}

export interface GetProductsResult {
  products: ProductWithRelations[]
  total: number
}

async function enrichBundleSeparatePurchaseTotals(
  products: ProductWithRelations[],
): Promise<ProductWithRelations[]> {
  const bundles = products.filter((p) => isBundleProductSlug(p.slug))
  if (bundles.length === 0) return products

  const componentSlugs = new Set<string>()
  for (const bundle of bundles) {
    const refs = getBundleComponentRefs(bundle.slug)
    refs?.forEach((ref) => componentSlugs.add(ref.slug))
  }
  if (componentSlugs.size === 0) return products

  const [componentProducts, catalogIndex] = await Promise.all([
    fetchProductsBySlugs([...componentSlugs]),
    getCatalogDiscountIndexForPricing(),
  ])
  if (componentProducts.length === 0) return products

  return products.map((product) => {
    if (!isBundleProductSlug(product.slug)) return product
    const separate = resolveBundleSeparatePurchaseTotals(
      product.slug,
      componentProducts,
      Date.now(),
      catalogIndex,
    )
    return { ...product, bundleSeparatePurchaseTotal: separate }
  })
}

export async function getProductsBySlugs(slugs: string[]): Promise<ProductWithRelations[]> {
  return fetchProductsBySlugs(slugs)
}

async function fetchProductsBySlugs(slugs: string[]): Promise<ProductWithRelations[]> {
  const unique = [...new Set(slugs.map((s) => s.trim().toLowerCase()).filter(Boolean))]
  if (unique.length === 0) return []
  if (!isSupabaseConfigured()) return []

  let q = getSupabase()
    .from('products')
    .select(
      `
      *,
      variants:product_variants(*),
      category:categories(*)
    `,
    )
    .in('slug', unique)
    .eq('is_active', true)
  q = applyBrandFilter(q, { scope: 'storefront' })
  const { data, error } = await q
  if (error) {
    console.error('[getProductsBySlugs] Hata:', error.message)
    return []
  }
  const rows = (data ?? []) as ProductQueryResult[]
  return rows.map(transformProductData)
}

export async function getProducts(options: GetProductsOptions = {}): Promise<GetProductsResult> {
  if (!isSupabaseConfigured()) {
    if (!shouldListIntroPackages(options)) {
      console.warn('[getProducts] Supabase ortam değişkenleri eksik; boş liste dönülüyor.')
      return { products: [], total: 0 }
    }
    return introOnlyProductResult(options)
  }

  const supabase = getSupabase()
  const {
    categorySlug,
    excludeCategorySubtreeRootSlug,
    isActive = true,
    isFeatured,
    isNew,
    inStockOnly = false,
    limit = 12,
    offset = 0,
    orderBy = 'newest',
    search,
  } = options
  let categorySubtreeRootSlug = options.categorySubtreeRootSlug

  if (search) {
    const poolCap = 500
    const { products: pool } = await getProducts({
      ...options,
      search: undefined,
      limit: poolCap,
      offset: 0,
      orderBy: options.orderBy ?? 'name',
    })
    const ranked = filterAndRankProductsBySearch(pool, search)
    const total = ranked.length
    const page = ranked.slice(offset, offset + limit)
    return { products: page, total }
  }

  if (
    legacyGoldyliumCatalogScope() &&
    !search &&
    !categorySlug &&
    !categorySubtreeRootSlug &&
    !excludeCategorySubtreeRootSlug
  ) {
    categorySubtreeRootSlug = GOLDYLIUM_CATALOG_ROOT_SLUG
  }

  let categoryId: string | null = null
  let categoryIdsIn: string[] | null = null
  let categoryIdsExclude: string[] | null = null

  if (categorySlug) {
    let catQuery = supabase.from('categories').select('id').eq('slug', categorySlug)
    catQuery = applyBrandFilter(catQuery, { scope: 'storefront' })
    const { data: cat } = await catQuery.maybeSingle()
    if (cat) categoryId = cat.id
    if (categorySlug === INTRO_CATEGORY_SLUG && !categoryId) {
      return introOnlyProductResult({
        ...options,
        categorySlug,
        inStockOnly,
        limit,
        offset,
        search,
      })
    }
  } else if (categorySubtreeRootSlug) {
    if (categorySubtreeRootSlug === GOLDYLIUM_CATALOG_ROOT_SLUG) {
      const ids = await getGoldyliumCategoryIds()
      categoryIdsIn = ids.length > 0 ? ids : null
    } else {
      const { getAllCategories } = await import('@/lib/categories')
      const all = await getAllCategories()
      const root = all.find((c) => c.slug === categorySubtreeRootSlug)
      if (root) {
        categoryIdsIn = [root.id, ...all.filter((c) => c.parent_id === root.id).map((c) => c.id)]
      }
    }
  }

  // Kozmetik/parfüm ağacı hariç — genel liste ve arama dahil
  if (!categorySlug && !categorySubtreeRootSlug && excludeCategorySubtreeRootSlug) {
    if (excludeCategorySubtreeRootSlug === GOLDYLIUM_CATALOG_ROOT_SLUG) {
      const ids = await getGoldyliumCategoryIds()
      categoryIdsExclude = ids.length > 0 ? ids : null
    }
  }

  function applyCategoryFilters<T extends { eq: (col: string, val: string) => T; in: (col: string, vals: string[]) => T; not: (col: string, op: string, val: string) => T }>(
    q: T
  ): T {
    const scoped = applyBrandFilter(q, { scope: 'storefront' })
    if (categoryId) return scoped.eq('category_id', categoryId)
    if (categoryIdsIn?.length) return scoped.in('category_id', categoryIdsIn)
    if (categoryIdsExclude?.length) {
      return scoped.not('category_id', 'in', `(${categoryIdsExclude.join(',')})`)
    }
    return scoped
  }

  function isInStock(p: {
    stock_quantity?: number | null
    variants?: Array<{ stock?: number | null; stock_quantity?: number | null; is_active?: boolean | null }> | null
  }): boolean {
    const variants = p.variants ?? []
    if (variants.length === 0) return (p.stock_quantity ?? 0) > 0
    return variants.some((v) => {
      const stock = v.stock_quantity ?? v.stock ?? 0
      return v.is_active !== false && stock > 0
    })
  }

  let total = 0
  if (inStockOnly) {
    let stockCountQuery = supabase
      .from('products')
      .select('slug, stock_quantity, variants:product_variants(stock, stock_quantity, is_active)')
    if (isActive !== undefined) stockCountQuery = stockCountQuery.eq('is_active', isActive)
    if (isFeatured !== undefined) stockCountQuery = stockCountQuery.eq('is_featured', isFeatured)
    if (isNew !== undefined) stockCountQuery = stockCountQuery.eq('is_new', isNew)
    stockCountQuery = applyCategoryFilters(stockCountQuery)
    if (search) stockCountQuery = stockCountQuery.ilike('name', `%${search}%`)
    const { data: allForCount } = await stockCountQuery
    const stockRows = (allForCount ?? []) as Array<{
      slug?: string | null
      stock_quantity?: number | null
      variants?: Array<{ stock?: number | null; stock_quantity?: number | null; is_active?: boolean | null }> | null
    }>
    const hasIntro = stockRows.some((row) => isIntroPackageSlug(row.slug))
    const componentStock = hasIntro ? await load355StockMap() : null
    total = stockRows.filter((row) => {
      const fromComponents = componentStock
        ? introPackageInStockFromComponents(row.slug, componentStock)
        : null
      if (fromComponents !== null) return fromComponents
      return isInStock(row)
    }).length
  } else {
    let countQuery = supabase.from('products').select('id', { count: 'exact', head: true })
    if (isActive !== undefined) countQuery = countQuery.eq('is_active', isActive)
    if (isFeatured !== undefined) countQuery = countQuery.eq('is_featured', isFeatured)
    if (isNew !== undefined) countQuery = countQuery.eq('is_new', isNew)
    countQuery = applyCategoryFilters(countQuery)
    if (search) countQuery = countQuery.ilike('name', `%${search}%`)
    const { count: totalCount } = await countQuery
    total = totalCount ?? 0
  }

  const productSelect = `
      *,
      variants:product_variants(*),
      category:categories(*)
    `

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function baseListQuery(): any {
    let q = supabase.from('products').select(productSelect)
    if (isActive !== undefined) q = q.eq('is_active', isActive)
    if (isFeatured !== undefined) q = q.eq('is_featured', isFeatured)
    if (isNew !== undefined) q = q.eq('is_new', isNew)
    q = applyCategoryFilters(q)
    if (search) q = q.ilike('name', `%${search}%`)
    return q
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function applyListOrdering(q: any, sortMode: 'primary' | 'fallback'): any {
    if (sortMode === 'fallback') {
      if (orderBy === 'popular') {
        return q.order('sale_count', { ascending: false, nullsFirst: false })
      }
      if (orderBy === 'oldest') {
        return q.order('created_at', { ascending: true })
      }
      return q.order('created_at', { ascending: false })
    }

    switch (orderBy) {
      case 'oldest':
        return q.order('created_at', { ascending: true })
      case 'name':
        return q.order('name', { ascending: true })
      case 'popular':
        return q
          .order('featured_sort_order', { ascending: true, nullsFirst: false })
          .order('sale_count', { ascending: false, nullsFirst: false })
      case 'price_asc':
        return q.order('base_price', { ascending: true, nullsFirst: false })
      case 'price_desc':
        return q.order('base_price', { ascending: false, nullsFirst: false })
      case 'newest':
      default:
        return q
          .order('harvest_sort_order', { ascending: true, nullsFirst: false })
          .order('created_at', { ascending: false })
    }
  }

  async function fetchProductRows(
    dbOffset: number,
    rowLimit: number,
    sortMode: 'primary' | 'fallback'
  ): Promise<{ rows: ProductQueryResult[]; error: Error | null }> {
    let q = applyListOrdering(baseListQuery(), sortMode)
    const { data, error } = await q.range(dbOffset, dbOffset + rowLimit - 1)
    if (error) {
      return { rows: [], error: new Error(error.message) }
    }
    return { rows: (data ?? []) as ProductQueryResult[], error: null }
  }

  // Stok filtresi: offset = atlanacak stokta ürün sayısı (DB satır offset'i değil)
  if (inStockOnly) {
    const collected: ProductWithRelations[] = []
    const seenIds = new Set<string>()
    let componentStockForList: Record<string, number> | null = null
    let skipped = 0
    let dbOffset = 0
    const chunk = Math.max(limit * 4, 36)
    let sortMode: 'primary' | 'fallback' = 'primary'

    while (collected.length < limit) {
      let { rows, error } = await fetchProductRows(dbOffset, chunk, sortMode)
      if (
        error &&
        sortMode === 'primary' &&
        (orderBy === 'newest' || orderBy === 'popular') &&
        /harvest_sort_order|featured_sort_order|42703|PGRST204/i.test(error.message)
      ) {
        console.warn('[getProducts] Sıralama kolonu yok, varsayılan sıraya düşülüyor:', error.message)
        sortMode = 'fallback'
        ;({ rows, error } = await fetchProductRows(dbOffset, chunk, sortMode))
      }
      if (error) {
        console.error('[getProducts] Hata:', error.message)
        break
      }
      if (rows.length === 0) break

      for (const row of rows) {
        const product = transformProductData(row)
        if (isIntroPackageSlug(product.slug)) {
          if (!componentStockForList) componentStockForList = await load355StockMap()
          if (introPackageInStockFromComponents(product.slug, componentStockForList) !== true) continue
        } else if (!isInStock(product)) continue
        if (seenIds.has(product.id)) continue
        if (skipped < offset) {
          skipped++
          seenIds.add(product.id)
          continue
        }
        seenIds.add(product.id)
        collected.push(product)
        if (collected.length >= limit) break
      }

      dbOffset += rows.length
      if (rows.length < chunk) break
    }

    const enrichedStock = await enrichBundleSeparatePurchaseTotals(collected)
    return mergeIntroIntoProductList(enrichedStock, total, {
      ...options,
      inStockOnly,
      limit,
      offset,
      search,
    })
  }

  let sortMode: 'primary' | 'fallback' = 'primary'
  let { rows, error } = await fetchProductRows(offset, limit, sortMode)

  if (
    error &&
    sortMode === 'primary' &&
    (orderBy === 'newest' || orderBy === 'popular') &&
    /harvest_sort_order|featured_sort_order|42703|PGRST204/i.test(error.message)
  ) {
    console.warn('[getProducts] Sıralama kolonu yok, varsayılan sıraya düşülüyor:', error.message)
    sortMode = 'fallback'
    ;({ rows, error } = await fetchProductRows(offset, limit, sortMode))
  }

  if (error) {
    console.error('[getProducts] Hata:', error.message)
    return { products: [], total: 0 }
  }

  const products = await enrichBundleSeparatePurchaseTotals(rows.map(transformProductData))
  return mergeIntroIntoProductList(products, total, {
    ...options,
    inStockOnly,
    limit,
    offset,
    search,
  })
}

// ───────────────────────────────────────────────────────────────
// Slug ile tek ürün
// ───────────────────────────────────────────────────────────────

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  if (!isSupabaseConfigured()) {
    const intro = await getIntroStorefrontProduct(slug)
    if (intro) return intro
    const { getFallbackProductBySlug } = await import('@/lib/catalog-fallback')
    const fallback = getFallbackProductBySlug(slug)
    if (fallback) return fallback
    console.warn('[getProductBySlug] Supabase ortam değişkenleri eksik.')
    return null
  }

  let slugQuery = getSupabase()
    .from('products')
    .select(
      `
      *,
      variants:product_variants(*),
      category:categories(*)
    `
    )
    .eq('slug', slug)
    .eq('is_active', true)
  slugQuery = applyBrandFilter(slugQuery, { scope: 'storefront' })
  const { data, error } = await slugQuery.maybeSingle()

  if (error) {
    console.error('[getProductBySlug] Hata:', error.message)
    return null
  }

  if (!data) return getIntroStorefrontProduct(slug)

  const [enriched] = await enrichBundleSeparatePurchaseTotals([
    transformProductData(data as ProductQueryResult),
  ])
  if (!enriched) return null
  const [presented] = await presentIntroProducts([enriched])
  return presented ?? null
}

// ───────────────────────────────────────────────────────────────
// Kategori altı liste (getProducts üzerinden)
// ───────────────────────────────────────────────────────────────

export async function getProductsByCategory(
  categorySlug: string,
  options: { limit?: number; offset?: number } = {}
): Promise<ProductWithRelations[]> {
  const { products } = await getProducts({
    categorySlug,
    ...options,
  })
  return products
}

// ───────────────────────────────────────────────────────────────
// ID listesinden ürün çekme — checkout doğrulamasında kullanılır
// ───────────────────────────────────────────────────────────────

export async function getProductsByIds(ids: string[]): Promise<ProductWithRelations[]> {
  if (ids.length === 0) return []
  if (!isSupabaseConfigured()) {
    const catalog = await listIntroStorefrontProducts()
    return catalog.filter((product) => ids.includes(product.id))
  }

  const { data, error } = await getSupabase()
    .from('products')
    .select(`
      *,
      variants:product_variants(*),
      category:categories(*)
    `)
    .in('id', ids)

  if (error) {
    console.error('[getProductsByIds] Hata:', error.message)
    return []
  }

  const rows = (data as ProductQueryResult[]).map(transformProductData)
  const extras = await introProductsForMissingIds(ids, rows)
  return presentIntroProducts([...rows, ...extras])
}

/**
 * Sepet doğrulama için dar select. Açıklama / SEO metni JSON parse'ı
 * Workers CPU'sunu şişirmesin. Fiyat fonksiyonlarının okuduğu kolonlar durur.
 */
export async function getProductsForCart(ids: string[]): Promise<ProductWithRelations[]> {
  if (ids.length === 0) return []
  if (!isSupabaseConfigured()) {
    const catalog = await listIntroStorefrontProducts()
    return catalog.filter((product) => ids.includes(product.id))
  }

  let cartQuery = getSupabase()
    .from('products')
    .select(`
      ${cartProductSelect()}${CART_VARIANTS_MULTILINE}`)
    .in('id', ids)
  cartQuery = applyBrandFilter(cartQuery, { scope: 'storefront' })

  const { data, error } = await cartQuery

  if (error) {
    console.error('[getProductsForCart] Hata:', error.message)
    return []
  }

  const rows = (data as unknown as ProductQueryResult[]).map(transformProductData)
  const extras = await introProductsForMissingIds(ids, rows)
  return presentIntroProducts([...rows, ...extras])
}

/** Sepet doğrulama: ürün kiracı markası mağaza ile uyumlu mu */
export function productMatchesStorefrontBrand(product: Product): boolean {
  if (!isBrandDbFilterEnabled()) return true
  const store = getBrand()
  const pb = product.brand?.trim().toLowerCase()
  if (!pb) return store === 'drsenol'
  return isBrandId(pb) ? pb === store : true
}

// ───────────────────────────────────────────────────────────────
// Görüntülenme — anon güncelleme RLS'e bağlı; sessiz başarısızlık
// ───────────────────────────────────────────────────────────────

export async function incrementProductViewCount(productId: string): Promise<void> {
  if (!isSupabaseConfigured()) return

  const supabase = getSupabase()
  const { data: product, error: fetchErr } = await supabase
    .from('products')
    .select('view_count')
    .eq('id', productId)
    .maybeSingle()

  if (fetchErr || !product) return

  const next = coerceFiniteNumber(product.view_count, 0) + 1

  await supabase.from('products').update({ view_count: next }).eq('id', productId)
}

// ───────────────────────────────────────────────────────────────
// Normalize + varsayılan varyant
// ───────────────────────────────────────────────────────────────

function transformProductData(raw: ProductQueryResult): ProductWithRelations {
  const base = normalizeProductRow(raw as Product)
  let variants = (raw.variants ?? []).map(normalizeVariant)
  variants = variants.filter((v) => v.is_active !== false)

  variants.sort((a, b) => {
    const aOrder = a.display_order ?? 999
    const bOrder = b.display_order ?? 999
    return coerceFiniteNumber(aOrder, 999) - coerceFiniteNumber(bOrder, 999)
  })

  const defaultVariant = findDefaultVariant(variants) ?? variants[0] ?? null

  const cat = raw.category ? raw.category : null

  return {
    ...base,
    variants,
    default_variant: defaultVariant,
    category: cat,
  }
}
