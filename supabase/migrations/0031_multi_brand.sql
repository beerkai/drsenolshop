-- ═══════════════════════════════════════════════════════════════
-- 0031_multi_brand.sql — Çoklu mağaza markası (drsenol | goldylium)
-- Uygulama: Supabase SQL Editor → sonra NEXT_PUBLIC_BRAND_DB_FILTER=1
-- products.brand: önceden kullanılmayan nullable alan → kiracı markası
-- ═══════════════════════════════════════════════════════════════

-- ─── Yardımcı: kozmetik / Goldylium katalog işaretleri (kod ile uyumlu) ───
-- GOLDYLIUM_CATALOG_ROOT_SLUG = 'kozmetik'

-- ─── categories ─────────────────────────────────────────────────
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

UPDATE public.categories
SET brand = 'goldylium'
WHERE slug = 'kozmetik'
   OR slug LIKE 'kozmetik-%'
   OR parent_id IN (SELECT id FROM public.categories WHERE slug = 'kozmetik');

ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_brand_check;
ALTER TABLE public.categories
  ADD CONSTRAINT categories_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

CREATE INDEX IF NOT EXISTS categories_brand_idx ON public.categories(brand);

ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_slug_key;
CREATE UNIQUE INDEX IF NOT EXISTS categories_brand_slug_uidx ON public.categories(brand, slug);

-- ─── products ───────────────────────────────────────────────────
-- Mevcut brand kolonu (ürün hattı için ayrılmıştı, kullanılmıyordu) → kiracı
UPDATE public.products SET brand = 'drsenol' WHERE brand IS NULL;

UPDATE public.products p
SET brand = 'goldylium'
WHERE p.category_id IN (
  SELECT c.id FROM public.categories c
  WHERE c.slug = 'kozmetik' OR c.slug LIKE 'kozmetik-%'
     OR c.parent_id IN (SELECT id FROM public.categories WHERE slug = 'kozmetik')
)
   OR p.slug LIKE '%-parfum%'
   OR p.slug LIKE '%-parfumu-%';

ALTER TABLE public.products ALTER COLUMN brand SET DEFAULT 'drsenol';
ALTER TABLE public.products ALTER COLUMN brand SET NOT NULL;

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_brand_check;
ALTER TABLE public.products
  ADD CONSTRAINT products_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

CREATE INDEX IF NOT EXISTS products_brand_idx ON public.products(brand);

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_slug_key;
CREATE UNIQUE INDEX IF NOT EXISTS products_brand_slug_uidx ON public.products(brand, slug);

-- ─── orders ─────────────────────────────────────────────────────
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_brand_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

CREATE INDEX IF NOT EXISTS orders_brand_idx ON public.orders(brand);
CREATE INDEX IF NOT EXISTS orders_brand_created_idx ON public.orders(brand, created_at DESC);

-- ─── coupons ────────────────────────────────────────────────────
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

ALTER TABLE public.coupons DROP CONSTRAINT IF EXISTS coupons_brand_check;
ALTER TABLE public.coupons
  ADD CONSTRAINT coupons_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

ALTER TABLE public.coupons DROP CONSTRAINT IF EXISTS coupons_code_key;
CREATE UNIQUE INDEX IF NOT EXISTS coupons_brand_code_uidx ON public.coupons(brand, code);

CREATE INDEX IF NOT EXISTS coupons_brand_idx ON public.coupons(brand);

-- ─── site_settings: (brand, key) bileşik kimlik ─────────────────
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

ALTER TABLE public.site_settings DROP CONSTRAINT IF EXISTS site_settings_brand_check;
ALTER TABLE public.site_settings
  ADD CONSTRAINT site_settings_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

-- Eski PK key → tüm satırlar drsenol; yeni satırlar brand ile
ALTER TABLE public.site_settings DROP CONSTRAINT IF EXISTS site_settings_pkey;
DROP INDEX IF EXISTS site_settings_brand_key_uidx;
CREATE UNIQUE INDEX site_settings_brand_key_uidx ON public.site_settings(brand, key);
ALTER TABLE public.site_settings ADD CONSTRAINT site_settings_pkey PRIMARY KEY USING INDEX site_settings_brand_key_uidx;

-- ─── newsletter_subscribers ─────────────────────────────────────
ALTER TABLE public.newsletter_subscribers ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

ALTER TABLE public.newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_brand_check;
ALTER TABLE public.newsletter_subscribers
  ADD CONSTRAINT newsletter_subscribers_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

ALTER TABLE public.newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_email_key;
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_brand_email_uidx ON public.newsletter_subscribers(brand, email);

CREATE INDEX IF NOT EXISTS newsletter_brand_idx ON public.newsletter_subscribers(brand);

-- ─── product_reviews (denormalize — ürün silinse filtre için) ─────
ALTER TABLE public.product_reviews ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'drsenol';

UPDATE public.product_reviews r
SET brand = COALESCE(p.brand, 'drsenol')
FROM public.products p
WHERE p.id = r.product_id;

ALTER TABLE public.product_reviews DROP CONSTRAINT IF EXISTS product_reviews_brand_check;
ALTER TABLE public.product_reviews
  ADD CONSTRAINT product_reviews_brand_check CHECK (brand IN ('drsenol', 'goldylium'));

CREATE INDEX IF NOT EXISTS product_reviews_brand_idx ON public.product_reviews(brand);

-- ─── Kupon RPC — marka kapsamı (kolon yokken migration uygulanmadan çalışmaz) ───
CREATE OR REPLACE FUNCTION public.consume_coupon(p_code TEXT, p_subtotal NUMERIC, p_brand TEXT DEFAULT 'drsenol')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.coupons%ROWTYPE;
  discount NUMERIC := 0;
  b TEXT := COALESCE(NULLIF(TRIM(p_brand), ''), 'drsenol');
BEGIN
  SELECT * INTO c FROM public.coupons WHERE code = UPPER(p_code) AND brand = b FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Geçersiz kupon kodu.');
  END IF;
  IF NOT c.is_active THEN
    RETURN jsonb_build_object('ok', false, 'code', 'INACTIVE', 'message', 'Bu kupon kullanımda değil.');
  END IF;
  IF c.valid_from IS NOT NULL AND NOW() < c.valid_from THEN
    RETURN jsonb_build_object('ok', false, 'code', 'NOT_YET', 'message', 'Kupon henüz aktif değil.');
  END IF;
  IF c.valid_until IS NOT NULL AND NOW() > c.valid_until THEN
    RETURN jsonb_build_object('ok', false, 'code', 'EXPIRED', 'message', 'Kuponun süresi dolmuş.');
  END IF;
  IF c.max_uses > 0 AND c.used_count >= c.max_uses THEN
    RETURN jsonb_build_object('ok', false, 'code', 'EXHAUSTED', 'message', 'Kupon kullanım kotası dolmuş.');
  END IF;
  IF p_subtotal < c.min_subtotal THEN
    RETURN jsonb_build_object('ok', false, 'code', 'MIN_SUBTOTAL',
      'message', 'Bu kupon için minimum sepet tutarı: ' || c.min_subtotal::TEXT || ' TL.');
  END IF;

  IF c.discount_type = 'percent' THEN
    discount := ROUND(p_subtotal * c.discount_value / 100, 2);
  ELSE
    discount := LEAST(c.discount_value, p_subtotal);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'discount', discount,
    'code', c.code,
    'discount_type', c.discount_type,
    'discount_value', c.discount_value
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_code TEXT, p_brand TEXT DEFAULT 'drsenol')
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.coupons
  SET used_count = used_count + 1
  WHERE code = UPPER(p_code) AND brand = COALESCE(NULLIF(TRIM(p_brand), ''), 'drsenol');
$$;

REVOKE ALL ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.increment_coupon_usage(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(TEXT, TEXT) TO service_role;