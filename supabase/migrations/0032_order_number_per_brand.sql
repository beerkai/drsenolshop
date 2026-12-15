-- ═══════════════════════════════════════════════════════════════
-- 0032_order_number_per_brand.sql — Marka önekli sipariş numarası (ÖNERİ)
-- Uygulama sırası: 0031 sonrası. Bu dosya otomatik çalıştırılmaz;
-- canlıya almadan önce staging'de doğrulanmalıdır.
-- DS-YYYY-NNNN → drsenol, GL-YYYY-NNNN → goldylium (ayrı sekanslar)
-- ═══════════════════════════════════════════════════════════════

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq_drsenol;
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq_goldylium;

-- Mevcut DS siparişlerinden sekansı ileri al (idempotent tahmin)
DO $$
DECLARE
  max_ds INT := 0;
  max_gl INT := 0;
  y TEXT := TO_CHAR(NOW(), 'YYYY');
  part TEXT;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'brand'
  ) THEN
    SELECT COALESCE(MAX(
      NULLIF(SUBSTRING(order_number FROM '-(\d{4})$'), '')::INT
    ), 0) INTO max_ds
    FROM public.orders
    WHERE order_number ~ '^DS-[0-9]{4}-[0-9]{4}$'
      AND SUBSTRING(order_number FROM '^DS-([0-9]{4})-') = y;

    SELECT COALESCE(MAX(
      NULLIF(SUBSTRING(order_number FROM '-(\d{4})$'), '')::INT
    ), 0) INTO max_gl
    FROM public.orders
    WHERE order_number ~ '^GL-[0-9]{4}-[0-9]{4}$'
      AND SUBSTRING(order_number FROM '^GL-([0-9]{4})-') = y;
  END IF;

  PERFORM setval('public.order_number_seq_drsenol', GREATEST(max_ds, 1), max_ds > 0);
  PERFORM setval('public.order_number_seq_goldylium', GREATEST(max_gl, 1), max_gl > 0);
END $$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  year_str TEXT := TO_CHAR(NOW(), 'YYYY');
  seq_val BIGINT;
  prefix TEXT := 'DS';
  b TEXT := COALESCE(NULLIF(TRIM(NEW.brand), ''), 'drsenol');
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    IF b = 'goldylium' THEN
      prefix := 'GL';
      seq_val := nextval('public.order_number_seq_goldylium');
    ELSE
      prefix := 'DS';
      seq_val := nextval('public.order_number_seq_drsenol');
    END IF;
    NEW.order_number := prefix || '-' || year_str || '-' || LPAD(seq_val::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_generate_number ON public.orders;
CREATE TRIGGER orders_generate_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.generate_order_number();