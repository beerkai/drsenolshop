-- 0033_orders_is_test.sql
-- Test siparişleri raporlardan ayırmak için (drsenol + goldylium ortak DB)

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS is_test BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN public.orders.is_test IS
  'Admin/test siparişi; ciro ve analitik raporlara dahil edilmez.';

CREATE INDEX IF NOT EXISTS orders_is_test_idx ON public.orders (is_test)
  WHERE is_test = true;

-- Örnek (manuel, production’da isteğe bağlı):
-- UPDATE public.orders SET is_test = true
-- WHERE order_number IN (
--   'DS-2026-0010', 'DS-2026-0011', 'GL-2026-0001', 'GL-2026-0002'
-- );