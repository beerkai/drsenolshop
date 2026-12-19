-- ═══════════════════════════════════════════════════════════════
-- 0035_coupon_busra10.sql — Kupon mesajları + BUSRA10 seed
-- ═══════════════════════════════════════════════════════════════

-- consume_coupon: Türkçe hata metinleri (min. sepet = kampanya sonrası, kargo hariç)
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
  min_fmt TEXT;
BEGIN
  SELECT * INTO c FROM public.coupons WHERE code = UPPER(p_code) AND brand = b FOR UPDATE;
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

REVOKE ALL ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_coupon(TEXT, NUMERIC, TEXT) TO service_role;

-- Tek imzalı eski fonksiyon kalıntısı (şema yoksa no-op)
DROP FUNCTION IF EXISTS public.consume_coupon(TEXT, NUMERIC);

-- BUSRA10 — %10, min 1.000 TL, 31 Ocak 2027 23:59 +03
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
  'BUSRA10',
  'Büşra kodu — %10 indirim',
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