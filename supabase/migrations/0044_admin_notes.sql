-- ═══════════════════════════════════════════════════════════════
-- 0044_admin_notes.sql — Admin kişisel notlar, checklist, hatırlatıcı
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.admin_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_email TEXT NOT NULL,
  title TEXT,
  content TEXT,
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  remind_at TIMESTAMPTZ,
  reminder_done_at TIMESTAMPTZ,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS admin_notes_owner_updated_idx
  ON public.admin_notes (owner_email, updated_at DESC NULLS LAST, created_at DESC);

CREATE INDEX IF NOT EXISTS admin_notes_owner_remind_idx
  ON public.admin_notes (owner_email, remind_at)
  WHERE remind_at IS NOT NULL AND reminder_done_at IS NULL;

CREATE INDEX IF NOT EXISTS admin_notes_owner_pinned_idx
  ON public.admin_notes (owner_email, is_pinned)
  WHERE is_pinned = true;

ALTER TABLE public.admin_notes ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS admin_notes_set_updated_at ON public.admin_notes;
CREATE TRIGGER admin_notes_set_updated_at
  BEFORE UPDATE ON public.admin_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();