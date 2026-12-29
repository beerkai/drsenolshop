-- ═══════════════════════════════════════════════════════════════
-- 0045_catalog_discounts.sql — Mağaza katalog indirimleri (vitrin fiyatı)
-- Kuponlardan ayrı; admin API service_role ile yönetilir.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.catalog_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value >= 0),
  scope_type TEXT NOT NULL CHECK (scope_type IN ('all', 'category', 'products')),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  priority INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS catalog_discounts_active_idx
  ON public.catalog_discounts (is_active, starts_at, ends_at);
CREATE INDEX IF NOT EXISTS catalog_discounts_scope_idx
  ON public.catalog_discounts (scope_type, category_id);

CREATE TABLE IF NOT EXISTS public.catalog_discount_products (
  discount_id UUID NOT NULL REFERENCES public.catalog_discounts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  PRIMARY KEY (discount_id, product_id)
);

CREATE INDEX IF NOT EXISTS catalog_discount_products_product_idx
  ON public.catalog_discount_products (product_id);

DROP TRIGGER IF EXISTS catalog_discounts_set_updated_at ON public.catalog_discounts;
CREATE TRIGGER catalog_discounts_set_updated_at
  BEFORE UPDATE ON public.catalog_discounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.catalog_discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_discount_products ENABLE ROW LEVEL SECURITY;

-- Yılbaşı env kampanyası ile aynı varsayılan (kod: campaign.ts DEFAULTS)
INSERT INTO public.catalog_discounts (
  id,
  name,
  discount_type,
  discount_value,
  scope_type,
  starts_at,
  ends_at,
  is_active,
  priority
) VALUES (
  'a0000000-0000-4000-8000-000000000001',
  'Yılbaşı indirimi',
  'percent',
  30,
  'all',
  '2026-12-05T00:00:00+03:00'::timestamptz,
  '2026-12-31T23:59:59+03:00'::timestamptz,
  TRUE,
  0
) ON CONFLICT (id) DO NOTHING;