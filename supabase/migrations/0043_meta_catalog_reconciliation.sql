-- ═══════════════════════════════════════════════════════════════
-- 0043_meta_catalog_reconciliation.sql
-- ─ orders: onaylı pazarlama UTM (kimlik yok, yalnız kampanya/içerik)
-- ─ meta_capi_delivery_log: IC + Purchase teslimat özeti (PII yok)
-- İdempotent
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS marketing_utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS marketing_utm_content TEXT;

CREATE INDEX IF NOT EXISTS orders_marketing_utm_content_idx
  ON public.orders (marketing_utm_content)
  WHERE marketing_utm_content IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.meta_capi_delivery_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL CHECK (event_name IN ('InitiateCheckout', 'Purchase')),
  event_id TEXT NOT NULL,
  delivery_status TEXT NOT NULL CHECK (delivery_status IN ('sent', 'failed', 'skipped')),
  http_status INT,
  events_received INT CHECK (events_received IS NULL OR events_received >= 0),
  error_category TEXT,
  attempt_count INT NOT NULL DEFAULT 1 CHECK (attempt_count >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS meta_capi_delivery_log_event_id_idx
  ON public.meta_capi_delivery_log (event_id);

CREATE INDEX IF NOT EXISTS meta_capi_delivery_log_name_created_idx
  ON public.meta_capi_delivery_log (event_name, created_at DESC);

ALTER TABLE public.meta_capi_delivery_log ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS meta_capi_delivery_log_set_updated_at ON public.meta_capi_delivery_log;
CREATE TRIGGER meta_capi_delivery_log_set_updated_at
  BEFORE UPDATE ON public.meta_capi_delivery_log
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

REVOKE ALL ON public.meta_capi_delivery_log FROM anon, authenticated;

ALTER TABLE public.meta_capi_events
  ADD COLUMN IF NOT EXISTS meta_http_status INT,
  ADD COLUMN IF NOT EXISTS meta_events_received INT CHECK (meta_events_received IS NULL OR meta_events_received >= 0);