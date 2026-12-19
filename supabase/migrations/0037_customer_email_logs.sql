-- ═══════════════════════════════════════════════════════════════
-- 0037_customer_email_logs.sql — Müşteriye giden e-posta kayıtları
-- ═══════════════════════════════════════════════════════════════
--
-- Resend ile gönderilen işlem maillerinin HTML önizlemesi admin için.
-- Yalnız service_role erişir (RLS açık, policy yok).

CREATE TABLE IF NOT EXISTS public.customer_email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  template_key TEXT,
  order_number TEXT,
  provider_message_id TEXT,
  status TEXT NOT NULL DEFAULT 'sent',
  error_message TEXT,
  html_body TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT customer_email_logs_status_check CHECK (status IN ('sent', 'failed'))
);

CREATE INDEX IF NOT EXISTS customer_email_logs_recipient_sent_idx
  ON public.customer_email_logs (lower(recipient_email), sent_at DESC);

ALTER TABLE public.customer_email_logs ENABLE ROW LEVEL SECURITY;