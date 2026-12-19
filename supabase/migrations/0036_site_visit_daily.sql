-- ═══════════════════════════════════════════════════════════════
-- 0036_site_visit_daily.sql — Günlük anonim ziyaret / sepet istatistiği
-- Oturum başına gün başına tek satır; saatler hours_mask (24 bit).
-- Kişisel veri yok. Yalnız service_role (RLS, anon politikası yok).
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.site_visit_daily (
  session_id TEXT NOT NULL CHECK (char_length(session_id) BETWEEN 32 AND 40),
  visit_date TEXT NOT NULL CHECK (visit_date ~ '^\d{4}-\d{2}-\d{2}$'),
  hours_mask INTEGER NOT NULL DEFAULT 0,
  cart_added BOOLEAN NOT NULL DEFAULT FALSE,
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  PRIMARY KEY (session_id, visit_date)
);

CREATE INDEX IF NOT EXISTS site_visit_daily_visit_date_idx
  ON public.site_visit_daily (visit_date);

CREATE INDEX IF NOT EXISTS site_visit_daily_last_seen_idx
  ON public.site_visit_daily (last_seen DESC);

DROP TRIGGER IF EXISTS site_visit_daily_set_updated_at ON public.site_visit_daily;
CREATE TRIGGER site_visit_daily_set_updated_at
  BEFORE UPDATE ON public.site_visit_daily
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_visit_daily ENABLE ROW LEVEL SECURITY;

-- Atomik nabız — saat bitini OR'lar
CREATE OR REPLACE FUNCTION public.touch_site_visit_daily(
  p_session_id TEXT,
  p_visit_date TEXT,
  p_hour INT
) RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  bit INT;
  h INT;
BEGIN
  h := COALESCE(p_hour, 0);
  IF h < 0 OR h > 23 THEN
    h := 0;
  END IF;
  bit := 1 << h;
  INSERT INTO public.site_visit_daily (session_id, visit_date, hours_mask, last_seen)
  VALUES (p_session_id, p_visit_date, bit, NOW())
  ON CONFLICT (session_id, visit_date) DO UPDATE SET
    last_seen = EXCLUDED.last_seen,
    hours_mask = public.site_visit_daily.hours_mask | EXCLUDED.hours_mask,
    updated_at = NOW();
END;
$$;

-- Sepete ekle — aynı gün için oturumu işaretle
CREATE OR REPLACE FUNCTION public.mark_site_visit_cart(
  p_session_id TEXT,
  p_visit_date TEXT
) RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.site_visit_daily (session_id, visit_date, hours_mask, cart_added, last_seen)
  VALUES (p_session_id, p_visit_date, 0, TRUE, NOW())
  ON CONFLICT (session_id, visit_date) DO UPDATE SET
    cart_added = TRUE,
    last_seen = EXCLUDED.last_seen,
    updated_at = NOW();
END;
$$;