-- ═══════════════════════════════════════════════════════════════
-- 0038_customer_email_logs_attachment_names.sql
-- E-posta ek dosya adları (admin "Ek gönderildi" rozeti)
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.customer_email_logs
  ADD COLUMN IF NOT EXISTS attachment_names text[] NOT NULL DEFAULT '{}';