-- ═══════════════════════════════════════════════════════════════
-- 0032_order_number_per_brand.sql — Marka önekli sipariş numarası (ÖNERİ)
-- Önkoşul: 0031 uygulanmış olmalı (orders.brand)
-- DS-YYYY-NNNN → mevcut orders_yearly_seq (değişmez)
-- GL-YYYY-NNNN → order_number_seq_goldylium
-- ═══════════════════════════════════════════════════════════════

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'brand'
  ) THEN
    RAISE EXCEPTION '0032_order_number_per_brand: orders.brand kolonu yok — önce 0031_multi_brand.sql uygulayın';
  END IF;
END $$;

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq_goldylium;

DO $$
DECLARE
  max_gl INT := 0;
  y TEXT := TO_CHAR(NOW(), 'YYYY');
BEGIN
  SELECT COALESCE(MAX(
    NULLIF(SUBSTRING(order_number FROM '-(\d{4})$'), '')::INT
  ), 0) INTO max_gl
  FROM public.orders
  WHERE order_number ~ '^GL-[0-9]{4}-[0-9]{4}$'
    AND SUBSTRING(order_number FROM '^GL-([0-9]{4})-') = y;

  PERFORM setval('public.order_number_seq_goldylium', GREATEST(max_gl, 1), max_gl > 0);
END $$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  year_str TEXT;
  seq_val BIGINT;
  b TEXT := COALESCE(NULLIF(TRIM(NEW.brand), ''), 'drsenol');
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    year_str := TO_CHAR(COALESCE(NEW.created_at, NOW()), 'YYYY');
    IF b = 'goldylium' THEN
      seq_val := nextval('public.order_number_seq_goldylium');
      NEW.order_number := 'GL-' || year_str || '-' || LPAD(seq_val::TEXT, 4, '0');
    ELSE
      seq_val := nextval('public.orders_yearly_seq');
      NEW.order_number := 'DS-' || year_str || '-' || LPAD(seq_val::TEXT, 4, '0');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_generate_number ON public.orders;
CREATE TRIGGER orders_generate_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.generate_order_number();