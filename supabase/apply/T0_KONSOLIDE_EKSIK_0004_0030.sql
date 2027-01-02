-- ═══════════════════════════════════════════════════════════════════════
-- T0 — Canlıda eksik olduğu varsayılan migration paketi (0004–0015, 0030)
-- ═══════════════════════════════════════════════════════════════════════
--
-- BU DOSYAYI BU ÇALIŞMADA ÇALIŞTIRMAYIN. Yalnızca inceleme ve manuel uygulama
-- taslağıdır (docs/migration-durum-raporu.md ile birlikte).
--
-- NASIL UYGULANIR (manuel):
--   1) Supabase Dashboard → SQL Editor → bu dosyanın tamamını yapıştır → Run
--   2) Uygulama sırası: dosya zaten tek transaction değil; bloklar sıralı
--      (aşağıdaki numaralandırma). 0017_stock_movement.sql ayrıca uygulanmış
--      olmalıdır (bu pakette yok).
--   3) Sonrasında schema.sql snapshot güncellenir (repo).
--
-- İdempotent: CREATE IF NOT EXISTS, ADD COLUMN IF NOT EXISTS, CREATE OR REPLACE,
-- DROP POLICY/TRIGGER IF EXISTS. Tekrar çalıştırmak güvenlidir.
--
-- EKSIK_MIGRATIONS.sql ile fark:
--   + 0011 anonymize_orders_for_user
--   + 0014 orders.reminded_at / reminder_count
--   + 0030 products.limited_batch_label
--   − 0018_admin_content (bu T0 kapsamı dışında; ayrı paket)
-- ═══════════════════════════════════════════════════════════════════════

-- ── Ön koşul: updated_at trigger fonksiyonu (0001'de tanımlı) ─────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════
-- 0004_daily_logs.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.daily_logs ADD COLUMN IF NOT EXISTS log_date DATE;
ALTER TABLE public.daily_logs ADD COLUMN IF NOT EXISTS author_email TEXT;
ALTER TABLE public.daily_logs ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.daily_logs ADD COLUMN IF NOT EXISTS metrics JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.daily_logs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

DO $$ BEGIN
  ALTER TABLE public.daily_logs
    ADD CONSTRAINT daily_logs_author_date_key UNIQUE (author_email, log_date);
EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS daily_logs_log_date_idx ON public.daily_logs(log_date DESC);
CREATE INDEX IF NOT EXISTS daily_logs_author_idx ON public.daily_logs(author_email);

DROP TRIGGER IF EXISTS daily_logs_set_updated_at ON public.daily_logs;
CREATE TRIGGER daily_logs_set_updated_at
  BEFORE UPDATE ON public.daily_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════
-- 0006_site_settings.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS site_settings_set_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_set_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read" ON public.site_settings
  FOR SELECT USING (true);

-- ═══════════════════════════════════════════════════════════════
-- 0010_newsletter.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  source TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS newsletter_email_idx ON public.newsletter_subscribers(email);
CREATE INDEX IF NOT EXISTS newsletter_active_idx ON public.newsletter_subscribers(is_active) WHERE is_active = TRUE;

DROP TRIGGER IF EXISTS newsletter_set_updated_at ON public.newsletter_subscribers;
CREATE TRIGGER newsletter_set_updated_at
  BEFORE UPDATE ON public.newsletter_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "newsletter_anon_insert" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_anon_insert" ON public.newsletter_subscribers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- ═══════════════════════════════════════════════════════════════
-- 0011_account_deletion.sql — anonymize_orders_for_user RPC
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.anonymize_orders_for_user(p_user_id UUID, p_email TEXT)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected INT := 0;
BEGIN
  UPDATE public.orders
  SET
    customer_email = 'deleted+' || substr(md5(coalesce(customer_email, '')), 1, 8) || '@deleted.local',
    customer_name = 'Silinmiş Hesap',
    customer_phone = NULL,
    user_id = NULL,
    shipping_address = '{}'::jsonb,
    billing_address = NULL,
    notes = COALESCE(notes, '') || ' [hesap silindi: ' || to_char(NOW(), 'YYYY-MM-DD') || ']'
  WHERE
    (p_user_id IS NOT NULL AND user_id = p_user_id)
    OR (p_email IS NOT NULL AND LOWER(customer_email) = LOWER(p_email));

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$;

REVOKE ALL ON FUNCTION public.anonymize_orders_for_user(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.anonymize_orders_for_user(UUID, TEXT) TO service_role;

-- ═══════════════════════════════════════════════════════════════
-- 0012_product_reviews.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID,
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS product_reviews_product_idx ON public.product_reviews(product_id, is_approved);
CREATE INDEX IF NOT EXISTS product_reviews_user_idx ON public.product_reviews(user_id);
CREATE INDEX IF NOT EXISTS product_reviews_pending_idx ON public.product_reviews(created_at) WHERE is_approved = FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS product_reviews_user_product_uidx
  ON public.product_reviews(product_id, user_id)
  WHERE user_id IS NOT NULL;

DROP TRIGGER IF EXISTS product_reviews_set_updated_at ON public.product_reviews;
CREATE TRIGGER product_reviews_set_updated_at
  BEFORE UPDATE ON public.product_reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "product_reviews_public_read" ON public.product_reviews;
CREATE POLICY "product_reviews_public_read" ON public.product_reviews
  FOR SELECT
  USING (is_approved = TRUE);

DROP POLICY IF EXISTS "product_reviews_owner_read" ON public.product_reviews;
CREATE POLICY "product_reviews_owner_read" ON public.product_reviews
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "product_reviews_owner_insert" ON public.product_reviews;
CREATE POLICY "product_reviews_owner_insert" ON public.product_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE VIEW public.product_review_stats AS
SELECT
  product_id,
  COUNT(*)::INT       AS review_count,
  AVG(rating)::FLOAT  AS avg_rating,
  COUNT(*) FILTER (WHERE rating = 5)::INT AS count_5,
  COUNT(*) FILTER (WHERE rating = 4)::INT AS count_4,
  COUNT(*) FILTER (WHERE rating = 3)::INT AS count_3,
  COUNT(*) FILTER (WHERE rating = 2)::INT AS count_2,
  COUNT(*) FILTER (WHERE rating = 1)::INT AS count_1
FROM public.product_reviews
WHERE is_approved = TRUE
GROUP BY product_id;

GRANT SELECT ON public.product_review_stats TO anon, authenticated;

-- ═══════════════════════════════════════════════════════════════
-- 0013_coupons.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value >= 0),
  min_subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  max_uses INT NOT NULL DEFAULT 0,
  used_count INT NOT NULL DEFAULT 0,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS coupons_code_idx ON public.coupons(code);

DROP TRIGGER IF EXISTS coupons_set_updated_at ON public.coupons;
CREATE TRIGGER coupons_set_updated_at
  BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_coupon(p_code TEXT, p_subtotal NUMERIC)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.coupons%ROWTYPE;
  discount NUMERIC := 0;
BEGIN
  SELECT * INTO c FROM public.coupons WHERE code = UPPER(p_code) FOR UPDATE;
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

CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_code TEXT)
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.coupons SET used_count = used_count + 1 WHERE code = UPPER(p_code);
$$;

REVOKE ALL ON FUNCTION public.consume_coupon(TEXT, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_coupon(TEXT, NUMERIC) TO service_role;

REVOKE ALL ON FUNCTION public.increment_coupon_usage(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(TEXT) TO service_role;

-- ═══════════════════════════════════════════════════════════════
-- 0014_order_reminders.sql
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS reminded_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS reminder_count INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS orders_pending_reminder_idx
  ON public.orders(created_at)
  WHERE status = 'pending' AND payment_status = 'pending';

-- ═══════════════════════════════════════════════════════════════
-- 0015_customer_notes.sql
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.customer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_email TEXT NOT NULL,
  admin_email TEXT,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS customer_notes_email_idx ON public.customer_notes(customer_email, created_at DESC);

ALTER TABLE public.customer_notes ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════
-- 0030_limited_batch_label.sql
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS limited_batch_label TEXT;