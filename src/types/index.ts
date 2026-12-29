// ═══════════════════════════════════════════════════════════════
// TypeScript Tipleri — Dr. Şenol Shop v0.2.0
// Mevcut ikas legacy kolonlarını + yeni v0.2.0 kolonlarını destekler
// ═══════════════════════════════════════════════════════════════

import { priceFromListAndDiscount, type PriceQuote } from '@/lib/campaign'
import { resolveCatalogPricingOpts, type CatalogPricingOpts } from '@/lib/catalog-discounts'
import { INTRO_PACK_LABEL } from '@/lib/intro-packages'
import { formatGrams, formatVolumeMl, normalizeVariantLabelText } from '@/lib/format'
import { isBundleProductSlug } from '@/lib/seasonal-config'
import { getImageUrl } from '@/lib/images'

export { formatPrice, formatGrams, formatVolumeMl } from '@/lib/format'

// ───────────────────────────────────────────────────────────────
// Sayı güvenliği (Supabase NUMERIC bazen string döner; çökmez)
// ───────────────────────────────────────────────────────────────

function toFiniteNumber(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

// ───────────────────────────────────────────────────────────────
// KATEGORİ
// ───────────────────────────────────────────────────────────────

export interface Category {
  id: string
  slug: string
  /** Kiracı marka (drsenol | goldylium) */
  brand?: string | null
  name: string
  description: string | null
  parent_id: string | null
  display_order: number | null
  image_url: string | null
  is_active: boolean | null
  meta_title: string | null
  meta_description: string | null
  created_at: string
  updated_at: string | null
}

/** Alt kategorilerle birlikte ağaç yapısı (navigasyon vb.) */
export interface CategoryWithChildren extends Category {
  children?: CategoryWithChildren[]
  product_count?: number
}

// ───────────────────────────────────────────────────────────────
// ÜRÜN VARYANTI (Gramaj, hacim seçenekleri)
// ───────────────────────────────────────────────────────────────

export interface ProductVariant {
  id: string
  product_id: string

  // ikas legacy kolonlar
  ikas_variant_id: string | null
  variant_type: string | null // "Gramaj", "Hacim" gibi
  variant_value: string | null // "355 gr.", "Standart" — legacy
  price: number // Liste/karşılaştırma fiyatı (üstü çizilecek senaryoda)
  discount_price: number | null // İndirimli satış fiyatı (varsa)
  stock: number | null // legacy stok

  // Yeni v0.2.0 kolonlar
  sku: string | null
  label: string | null // Yeni etiket (variant_value ile uyumlu)
  compare_price: number | null // Karşılaştırma (çizili) fiyatı
  weight_grams: number | null
  volume_ml: number | null
  stock_quantity: number | null // Yeni stok alanı
  is_default: boolean | null
  is_active: boolean | null
  display_order: number | null
  /** Varyanta özel galeri; boşsa URL gramaj eşlemesi kullanılır */
  images: string[] | null

  created_at: string
  updated_at: string | null
}

// ───────────────────────────────────────────────────────────────
// ÜRÜN
// ───────────────────────────────────────────────────────────────

export interface Product {
  id: string
  slug: string
  name: string

  // ikas legacy kolonlar
  ikas_id: string | null
  description: string | null // Eski açıklama
  metadata_title: string | null // Eski meta title
  metadata_description: string | null // Eski meta description
  is_active: boolean | null
  is_featured: boolean | null
  badge: string | null
  default_variant_label: string | null
  compare_price: number | null
  category_id: string | null
  images: string[] | null // TEXT[] — URL listesi

  // Kiracı mağaza markası (drsenol | goldylium) — migration 0031
  brand: string | null
  short_desc: string | null
  long_desc: string | null // Yeni uzun açıklama
  base_price: number | null
  tax_rate: number | null
  sku: string | null
  barcode: string | null
  weight_grams: number | null
  image_url: string | null
  is_new: boolean | null
  stock_quantity: number | null
  low_stock_threshold: number | null
  lab_report_url: string | null
  lot_number: string | null
  harvest_date: string | null // ISO date
  origin_location: string | null
  certifications: string[] | null // JSONB → dizi
  lab_values: Record<string, unknown> | null // JSONB nesne
  tags: string[] | null
  meta_title: string | null // Yeni meta title
  meta_description: string | null
  view_count: number | null
  sale_count: number | null
  /** Sahip yazar. Boşsa vitrinde sınırlı parti cümlesi gösterilmez. */
  limited_batch_label: string | null
  /** Katalog sıralaması — admin ürün yöneticisinden yönetilir (0018) */
  display_order: number | null
  /** Koleksiyon: En Yeni Hasat sırası (0024) */
  harvest_sort_order: number | null
  /** Koleksiyon: Öne Çıkanlar sırası (0024) */
  featured_sort_order: number | null

  created_at: string
  updated_at: string | null
}

/** Ürün + ilişkili varyant ve kategori */
export interface ProductWithRelations extends Product {
  variants?: ProductVariant[]
  category?: Category | null
  default_variant?: ProductVariant | null
  /** Paket ürün: bileşenlerin kampanyalı ayrı alım toplamı (sunucu hesabı) */
  bundleSeparatePurchaseTotal?: number | null
}

// ───────────────────────────────────────────────────────────────
// SİPARİŞ (v0.3.0 için hazır)
// ───────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentStatus = 'pending' | 'authorized' | 'captured' | 'failed' | 'refunded'

export type PaymentMethod = 'bank_transfer' | 'paytr' | 'iyzico' | 'stripe' | 'cash_on_delivery'

export interface Order {
  id: string
  order_number: string
  /** Kiracı marka (drsenol | goldylium) */
  brand?: string | null
  status: OrderStatus
  customer_email: string
  customer_phone: string | null
  customer_name: string
  user_id: string | null
  shipping_address: Record<string, unknown>
  billing_address: Record<string, unknown> | null
  shipping_method: string | null
  shipping_cost: number
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  payment_ref: string | null
  paytr_response: Record<string, unknown> | null
  paid_at: string | null
  notes: string | null
  tracking_number: string | null
  reminded_at: string | null
  reminder_count: number
  // 0017_stock_movement.sql
  stock_decremented_at: string | null
  coupon_code: string | null
  coupon_consumed_at: string | null
  /** Test siparişi — raporlara dahil değil (0033) */
  is_test?: boolean
  marketing_utm_campaign?: string | null
  marketing_utm_content?: string | null
  created_at: string
  updated_at: string | null
  shipped_at: string | null
  delivered_at: string | null
  cancelled_at: string | null
  // 0034_order_invoices.sql
  invoice_storage_path?: string | null
  invoice_filename?: string | null
  invoice_sent_at?: string | null
  invoice_sent_to?: string | null
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  variant_id: string | null
  product_name: string
  variant_label: string | null
  sku: string | null
  product_slug: string | null
  product_image: string | null
  unit_price: number
  tax_rate: number
  quantity: number
  subtotal: number
  created_at: string
}

// ───────────────────────────────────────────────────────────────
// ADMIN KULLANICI (v0.4.0 için hazır)
// ───────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string
  auth_user_id: string | null
  email: string
  full_name: string | null
  role: string
  is_active: boolean | null
  last_login_at: string | null
  created_at: string
}

// ───────────────────────────────────────────────────────────────
// HELPER GETTER'LAR — Legacy + yeni kolonlardan en uygun değeri al
// Sadece null/NaN güvenliği; hatalı şema için throw edilmez
// ───────────────────────────────────────────────────────────────

/** Ürün açıklaması: önce long_desc, yoksa description */
export function getProductDescription(product: Product): string {
  const long = product.long_desc
  const short = product.description
  if (long != null && String(long).trim() !== '') return String(long)
  if (short != null && String(short).trim() !== '') return String(short)
  return ''
}

/** Kısa açıklama */
export function getProductShortDesc(product: Product): string {
  const s = product.short_desc
  return s != null ? String(s) : ''
}

/** Meta başlık: meta_title → metadata_title → name */
export function getProductMetaTitle(product: Product): string {
  const m = product.meta_title ?? product.metadata_title ?? product.name
  return m != null ? String(m) : ''
}

/** Meta açıklama */
export function getProductMetaDescription(product: Product): string {
  const meta = product.meta_description ?? product.metadata_description
  if (meta != null && String(meta).trim() !== '') return String(meta)
  const desc = getProductDescription(product)
  return desc.length > 160 ? desc.slice(0, 160) : desc
}

/** Ana görsel: image_url veya images[0] → CDN URL */
export function getProductImage(product: Product): string | null {
  if (product.image_url != null && String(product.image_url).trim() !== '') {
    const u = getImageUrl(String(product.image_url))
    return u || null
  }
  const imgs = product.images
  if (imgs != null && imgs.length > 0 && imgs[0] != null && String(imgs[0]).trim() !== '') {
    const u = getImageUrl(String(imgs[0]))
    return u || null
  }
  return null
}

/** Tüm görseller (image_url önde, tekrarlar elenir) → CDN URL */
export function getProductImages(product: Product): string[] {
  const raw: string[] = []
  const primary = product.image_url != null ? String(product.image_url).trim() : ''
  if (primary !== '') raw.push(primary)
  const rest = product.images
  if (rest != null) {
    for (const url of rest) {
      const u = url != null ? String(url).trim() : ''
      if (u !== '' && u !== primary) raw.push(u)
    }
  }
  return raw.map((r) => getImageUrl(r)).filter(Boolean)
}

/** "1.500" → "1500", "850" → "850" */
function normalizeVariantSizeToken(raw: string): string {
  const t = raw.trim()
  if (/^\d{1,2}\.\d{3}$/.test(t)) return t.replace('.', '')
  if (t.includes(',')) return t.split(',')[0] ?? t
  return t.replace(/\./g, '')
}

/** Gramaj / hacim eşleme anahtarları (850, 355, 30 …) */
export function getVariantImageKeys(variant: ProductVariant): string[] {
  const keys = new Set<string>()

  const wg = variant.weight_grams
  if (wg !== null && wg !== undefined) {
    const n = Math.round(toFiniteNumber(wg, NaN))
    if (Number.isFinite(n) && n > 0) keys.add(String(n))
  }

  const vol = variant.volume_ml
  if (vol !== null && vol !== undefined) {
    const n = Math.round(toFiniteNumber(vol, NaN))
    if (Number.isFinite(n) && n > 0) keys.add(String(n))
  }

  // Etiket metninden gramaj/hacim — birim zorunlu (SKU'daki SIG-PACK-*-3 gibi paket
  // sayıları gramaj sanılmasın diye SKU burada kullanılmaz).
  const text = [variant.label, variant.variant_value].filter(Boolean).join(' ')
  const re = /(\d{1,4}(?:[.,]\d{3})?)\s*(?:gr\.?|g|ml|lt|l)\b/gi
  for (const m of text.matchAll(re)) {
    const token = normalizeVariantSizeToken(m[1] ?? '')
    if (token.length > 0) keys.add(token)
  }

  // Nadiren gramaj yalnızca SKU'da yazılıysa (ör. depo kodu "…-850g")
  const sku = variant.sku != null ? String(variant.sku).trim() : ''
  if (sku !== '' && /\d+\s*(?:gr\.?|g|ml|lt|l)\b/i.test(sku)) {
    for (const m of sku.matchAll(re)) {
      const token = normalizeVariantSizeToken(m[1] ?? '')
      if (token.length > 0) keys.add(token)
    }
  }

  return [...keys].sort((a, b) => b.length - a.length)
}

function imageUrlMatchesVariantKey(url: string, key: string): boolean {
  if (!key) return false
  const u = decodeURIComponent(url).toLowerCase()
  const k = key.toLowerCase()

  if (
    u.includes(`/${k}/`) ||
    u.includes(`/${k}-`) ||
    u.includes(`/${k}_`) ||
    u.includes(`-${k}-`) ||
    u.includes(`-${k}.`) ||
    u.includes(`_${k}_`) ||
    u.includes(`${k}g/`) ||
    u.includes(`${k}gr`) ||
    u.includes(`${k}ml`)
  ) {
    return true
  }

  // Dosya adında 850 — 85 ile 850 karışmasın diye sınır kontrolü
  const boundary = new RegExp(`(?:^|[^0-9])${k}(?:[^0-9]|$)`)
  return boundary.test(u)
}

/**
 * Seçili varyantın galerisi:
 * 1) variant.images doluysa onlar
 * 2) Ürün görsellerinde URL'de gramaj geçenler (ör. .../850/1.webp)
 * 3) Eşleşme yoksa tüm ürün görselleri
 */
export function getProductImagesForVariant(
  product: Product,
  variant: ProductVariant | null
): string[] {
  const all = getProductImages(product)
  if (!variant) return all

  const variantImages = variant.images
  if (variantImages && variantImages.length > 0) {
    return variantImages
      .map((u) => getImageUrl(String(u).trim()))
      .filter(Boolean)
  }

  const keys = getVariantImageKeys(variant)
  if (keys.length === 0 || all.length <= 1) return all

  const matched = all.filter((url) => keys.some((key) => imageUrlMatchesVariantKey(url, key)))
  return matched.length > 0 ? matched : all
}

/** Sipariş snapshot / DB — ham label (ör. `355 gr.`), main ile aynı */
export function getVariantLabel(variant: ProductVariant): string {
  const l = variant.label ?? variant.variant_value
  if (l != null && String(l).trim() !== '') return String(l)
  return 'Standart'
}

/** Vitrin ve ürün sayfası — `355 g`, `30 ml` vb. */
export function getVariantDisplayLabel(variant: ProductVariant): string {
  const rawLabel = `${variant.label ?? ''} ${variant.variant_value ?? ''}`
  if (rawLabel.includes(INTRO_PACK_LABEL)) return INTRO_PACK_LABEL

  const grams = variantSizeGrams(variant)
  if (grams) return formatGrams(grams)

  const volRaw = variant.volume_ml
  if (volRaw !== null && volRaw !== undefined) {
    const ml = Math.round(toFiniteNumber(volRaw, NaN))
    if (Number.isFinite(ml) && ml > 0) return formatVolumeMl(ml)
  }

  const l = variant.label ?? variant.variant_value
  if (l != null && String(l).trim() !== '') return normalizeVariantLabelText(String(l).trim())
  return 'Standart'
}

/** Stok: stock_quantity → stock → 0 */
export function getVariantStock(variant: ProductVariant): number {
  if (variant.stock_quantity !== null && variant.stock_quantity !== undefined) {
    return Math.max(0, toFiniteNumber(variant.stock_quantity, 0))
  }
  if (variant.stock !== null && variant.stock !== undefined) {
    return Math.max(0, toFiniteNumber(variant.stock, 0))
  }
  return 0
}

/**
 * Varyant fiyatı. Önce gerçek indirim (`discount_price < price`);
 * compare_price vitrinde rozet oluşturmaz. Aktif kampanya, o satış
 * fiyatının üstüne biner ve çizili fiyat kampanyasız tutardır.
 */
export function getVariantPrice(
  variant: ProductVariant,
  now = Date.now(),
  productSlug?: string | null,
  pricing?: CatalogPricingOpts | null,
): PriceQuote {
  const price = toFiniteNumber(variant.price, 0)
  const dpRaw = variant.discount_price
  const dp = dpRaw !== null && dpRaw !== undefined ? toFiniteNumber(dpRaw, NaN) : NaN
  const discountPrice = !Number.isNaN(dp) ? dp : null
  const quote = priceFromListAndDiscount(
    price,
    discountPrice,
    now,
    productSlug,
    resolveCatalogPricingOpts({
      ...pricing,
      productId: pricing?.productId ?? variant.product_id,
    }),
  )
  if (isBundleProductSlug(productSlug)) {
    return {
      ...quote,
      isSetBundle: true,
      separatePurchaseTotal: null,
    }
  }
  return quote
}

/** Etiket veya weight_grams içinden gramaj (355, 850, 1500) */
export function variantSizeGrams(variant: ProductVariant): number | null {
  const wg = variant.weight_grams
  if (wg !== null && wg !== undefined) {
    const n = Math.round(toFiniteNumber(wg, NaN))
    if (Number.isFinite(n) && n > 0) return n
  }

  const label = `${variant.label ?? ''} ${variant.variant_value ?? ''}`
  const match = label.match(/(\d{1,2}[.,]\d{3}|\d+(?:[.,]\d+)?)\s*(?:gr\.?|g\b)/i)
  if (!match) return null
  const token = match[1].replace(/\./g, '').replace(',', '.')
  const n = Math.round(Number(token))
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * Vitrin ve ürün sayfası ilk seçimi.
 * 355 gr + daha büyük kavanoz varsa fotoğrafla aynı olan 355 gr seçilir;
 * aksi halde is_default → display_order → ilk kayıt.
 */
function pickPreferredVariantAmong(candidates: ProductVariant[]): ProductVariant | null {
  if (candidates.length === 0) return null

  const jar355 = candidates.find((v) => variantSizeGrams(v) === 355)
  const hasLargerJar = candidates.some((v) => {
    const grams = variantSizeGrams(v)
    return grams !== null && grams > 355
  })
  if (jar355 && hasLargerJar) return jar355

  const defaultVariant = candidates.find((v) => v.is_default === true)
  if (defaultVariant) return defaultVariant

  const sorted = [...candidates].sort((a, b) => {
    const aOrder = a.display_order ?? 999
    const bOrder = b.display_order ?? 999
    return toFiniteNumber(aOrder, 999) - toFiniteNumber(bOrder, 999)
  })

  return sorted[0] ?? null
}

export function findDefaultVariant(variants: ProductVariant[]): ProductVariant | null {
  if (!variants || variants.length === 0) return null

  const active = variants.filter((v) => v.is_active !== false)
  if (active.length === 0) return null

  const inStock = active.filter((v) => getVariantStock(v) > 0)
  const preferredInStock = pickPreferredVariantAmong(inStock)
  if (preferredInStock) return preferredInStock

  return pickPreferredVariantAmong(active)
}

/** Ürün listeleme fiyatı: varsayılan varyant veya base_price/compare_price */
export function getProductStartingPrice(
  product: ProductWithRelations,
  now = Date.now(),
  pricing?: CatalogPricingOpts | null,
): PriceQuote | null {
  const pricingOpts = resolveCatalogPricingOpts({
    ...pricing,
    productId: pricing?.productId ?? product.id,
    categoryId: pricing?.categoryId ?? product.category_id,
  })

  const variants = product.variants
  if (!variants || variants.length === 0) {
    const baseRaw = product.base_price
    if (baseRaw === null || baseRaw === undefined) return null
    const base = toFiniteNumber(baseRaw, NaN)
    if (Number.isNaN(base)) return null

    return priceFromListAndDiscount(base, null, now, product.slug, pricingOpts)
  }

  const defaultVar = findDefaultVariant(variants)
  if (!defaultVar) return null

  const quote = getVariantPrice(defaultVar, now, product.slug, pricingOpts)
  if (
    isBundleProductSlug(product.slug) &&
    product.bundleSeparatePurchaseTotal !== null &&
    product.bundleSeparatePurchaseTotal !== undefined
  ) {
    return {
      ...quote,
      isSetBundle: true,
      separatePurchaseTotal: product.bundleSeparatePurchaseTotal,
    }
  }
  return quote
}

/** Stok durumu: varyant yoksa ürün stoğu; varsa en az bir aktif varyantta stok */
export function isProductInStock(product: ProductWithRelations): boolean {
  const variants = product.variants
  if (!variants || variants.length === 0) {
    const sq = product.stock_quantity
    return sq !== null && sq !== undefined && toFiniteNumber(sq, 0) > 0
  }

  return variants.some((v) => {
    const isActive = v.is_active !== false
    const stock = getVariantStock(v)
    return isActive && stock > 0
  })
}

