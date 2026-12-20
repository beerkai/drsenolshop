-- ═══════════════════════════════════════════════════════════════
-- 0041_coupon_ilkyaz10_normalize.sql — ILKYAZ10 + kupon kodu normalize
-- ─ Türkçe İ/ı ile ASCII I/i kombinasyonları aynı koda düşer
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.normalize_coupon_code(p_code TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT UPPER(
    REPLACE(
      REPLACE(TRIM(p_code), E'\u0130', 'I'),
      E'\u0131', 'i'
    )
  );
$$;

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
  norm_code TEXT := public.normalize_coupon_code(p_code);
  min_fmt TEXT;
BEGIN
  SELECT * INTO c FROM public.coupons WHERE code = norm_code AND brand = b FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Geçersiz indirim kodu.');
  END IF;
  IF NOT c.is_active THEN
    RETURN jsonb_build_object('ok', false, 'code', 'INACTIVE', 'message', 'Bu indirim kodu şu anda kullanılamıyor.');
  END IF;
  IF c.valid_from IS NOT NULL AND NOW() < c.valid_from THEN
    RETURN jsonb_build_object('ok', false, 'code', 'NOT_YET', 'message', 'Bu indirim kodu henüz aktif değil.');
  END IF;
  IF c.valid_until IS NOT NULL AND NOW() > c.valid_until THEN
    RETURN jsonb_build_object('ok', false, 'code', 'EXPIRED', 'message', 'Bu indirim kodunun süresi dolmuş.');
  END IF;
  IF c.max_uses > 0 AND c.used_count >= c.max_uses THEN
    RETURN jsonb_build_object('ok', false, 'code', 'EXHAUSTED', 'message', 'Bu indirim kodunun kullanım limiti dolmuş.');
  END IF;
  IF p_subtotal < c.min_subtotal THEN
    min_fmt := trim(trailing '.' from trim(trailing '0' from to_char(c.min_subtotal, 'FM999999999990.00')));
    RETURN jsonb_build_object('ok', false, 'code', 'MIN_SUBTOTAL',
      'message', 'Bu kod için minimum sepet tutarı ' || min_fmt || ' TL''dir (kampanya indirimi sonrası, kargo hariç).');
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
  WHERE code = public.normalize_coupon_code(p_code)
    AND brand = COALESCE(NULLIF(TRIM(p_brand), ''), 'drsenol');
$$;

REVOKE ALL ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.increment_coupon_usage(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(TEXT, TEXT) TO service_role;

-- ILKYAZ10 — BUSRA10 ile aynı koşullar (%10, min 1.000 TL, 31 Ocak 2027 23:59 +03)
INSERT INTO public.coupons (
  brand,
  code,
  description,
  discount_type,
  discount_value,
  min_subtotal,
  max_uses,
  valid_from,
  valid_until,
  is_active
)
VALUES (
  'drsenol',
  'ILKYAZ10',
  'İlkyaz kodu — %10 indirim',
  'percent',
  10,
  1000,
  0,
  NULL,
  TIMESTAMPTZ '2027-01-31T23:59:59+03:00',
  TRUE
)
ON CONFLICT (brand, code) DO UPDATE SET
  description = EXCLUDED.description,
  discount_type = EXCLUDED.discount_type,
  discount_value = EXCLUDED.discount_value,
  min_subtotal = EXCLUDED.min_subtotal,
  max_uses = EXCLUDED.max_uses,
  valid_from = EXCLUDED.valid_from,
  valid_until = EXCLUDED.valid_until,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();