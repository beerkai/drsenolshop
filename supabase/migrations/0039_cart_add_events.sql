-- ═══════════════════════════════════════════════════════════════
-- 0039_cart_add_events.sql — Ürün bazlı sepete ekleme olayları
-- Anonim mağaza telemetrisi; yalnız service_role (RLS, policy yok).
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.cart_add_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT,
  product_slug TEXT,
  product_title TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 999),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS cart_add_events_created_at_idx
  ON public.cart_add_events (created_at DESC);

CREATE INDEX IF NOT EXISTS cart_add_events_product_id_idx
  ON public.cart_add_events (product_id)
  WHERE product_id IS NOT NULL;

ALTER TABLE public.cart_add_events ENABLE ROW LEVEL SECURITY;