-- ═══════════════════════════════════════════════════════════════
-- 0034_order_invoices.sql — Sipariş e-fatura depolama + e-posta kaydı
-- Özel bucket: müşteri faturaları herkese açık değil (service_role / admin API).
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS invoice_storage_path TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS invoice_filename TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS invoice_sent_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS invoice_sent_to TEXT;

CREATE INDEX IF NOT EXISTS orders_invoice_sent_at_idx
  ON public.orders (invoice_sent_at DESC)
  WHERE invoice_sent_at IS NOT NULL;

-- ─── Storage: order-invoices (private) ─────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'order-invoices',
  'order-invoices',
  false,
  10485760,
  ARRAY[
    'application/pdf',
    'application/xml',
    'text/xml',
    'text/html',
    'application/xhtml+xml'
  ]::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = GREATEST(COALESCE(storage.buckets.file_size_limit, 0), EXCLUDED.file_size_limit),
  allowed_mime_types = (
    SELECT ARRAY(
      SELECT DISTINCT mime
      FROM unnest(
        COALESCE(storage.buckets.allowed_mime_types, ARRAY[]::text[])
        || EXCLUDED.allowed_mime_types
      ) AS mime
    )
  );