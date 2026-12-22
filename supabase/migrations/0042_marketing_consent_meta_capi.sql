-- ═══════════════════════════════════════════════════════════════
-- 0042_marketing_consent_meta_capi.sql — Pazarlama izni kaydı + Meta
-- Conversions API Purchase tekilleştirme
-- ─ consent_records: her çerez kararı ayrı satır (ekle-yalnız). Kişisel
--   veri yok: rastgele subject_id + bayraklar + politika sürümü.
-- ─ meta_capi_events: sipariş başına tek Purchase (event_id UNIQUE);
--   yeniden deneme ve yinelenen PayTR bildiriminde ikinci gönderim olmaz.
--   match_data (IP, tarayıcı, _fbp/_fbc) gönderimden sonra silinir.
-- ─ İkisi de yalnız service_role: RLS açık, politika yok.
-- İdempotent: tekrar çalıştırılabilir. public.set_updated_at() şemada mevcut.
-- ═══════════════════════════════════════════════════════════════

-- ─── consent_records ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.consent_records (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject_id UUID NOT NULL,
  analytics BOOLEAN NOT NULL,
  marketing BOOLEAN NOT NULL,
  policy_version TEXT NOT NULL CHECK (char_length(policy_version) BETWEEN 1 AND 32),
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Kaynak listesi değişebilir: kısıt her çalıştırmada yeniden kurulur.
ALTER TABLE public.consent_records DROP CONSTRAINT IF EXISTS consent_records_source_check;
ALTER TABLE public.consent_records ADD CONSTRAINT consent_records_source_check
  CHECK (source IN ('banner_accept_all', 'banner_reject_all', 'preferences', 'withdraw', 'resync'));

CREATE INDEX IF NOT EXISTS consent_records_subject_latest_idx
  ON public.consent_records (subject_id, id DESC);

CREATE INDEX IF NOT EXISTS consent_records_created_at_idx
  ON public.consent_records (created_at);

ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS consent_records_set_updated_at ON public.consent_records;
CREATE TRIGGER consent_records_set_updated_at
  BEFORE UPDATE ON public.consent_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─── meta_capi_events ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.meta_capi_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT NOT NULL,
  event_name TEXT NOT NULL CHECK (event_name IN ('Purchase')),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  consent_subject_id UUID,
  status TEXT NOT NULL DEFAULT 'awaiting_payment'
    CHECK (status IN ('awaiting_payment', 'sending', 'sent', 'failed', 'skipped')),
  skip_reason TEXT,
  attempts INT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error TEXT,
  match_data JSONB,
  value NUMERIC(10, 2) CHECK (value IS NULL OR value >= 0),
  currency TEXT CHECK (currency IS NULL OR currency = 'TRY'),
  claimed_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS meta_capi_events_event_id_idx
  ON public.meta_capi_events (event_id);

CREATE INDEX IF NOT EXISTS meta_capi_events_order_id_idx
  ON public.meta_capi_events (order_id);

CREATE INDEX IF NOT EXISTS meta_capi_events_status_created_idx
  ON public.meta_capi_events (status, created_at);

ALTER TABLE public.meta_capi_events ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS meta_capi_events_set_updated_at ON public.meta_capi_events;
CREATE TRIGGER meta_capi_events_set_updated_at
  BEFORE UPDATE ON public.meta_capi_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Supabase yeni tablolara anon/authenticated yetkisi verir; RLS zaten kapatır,
-- yetki de kaldırılır (Data API'de görünmesinler).
REVOKE ALL ON public.consent_records FROM anon, authenticated;
REVOKE ALL ON public.meta_capi_events FROM anon, authenticated;
