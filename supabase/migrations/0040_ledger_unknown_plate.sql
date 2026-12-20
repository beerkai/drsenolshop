-- ═══════════════════════════════════════════════════════════════
-- 0040_ledger_unknown_plate.sql — BİLİNMEYEN plaka (Türkçe İ)
-- ═══════════════════════════════════════════════════════════════
-- Uygulama UNKNOWN_PLATE olarak BİLİNMEYEN kaydeder; 0007 CHECK yalnızca
-- ASCII [A-Z] kabul ettiği için INSERT ledger_entries_plate_format_check ile düşer.

ALTER TABLE public.ledger_entries
  DROP CONSTRAINT IF EXISTS ledger_entries_plate_format_check;

DO $$ BEGIN
  ALTER TABLE public.ledger_entries
    ADD CONSTRAINT ledger_entries_plate_format_check
    CHECK (
      plate = 'BİLİNMEYEN'
      OR plate = 'BILINMEYEN'
      OR plate ~ '^([0-9]{2}[A-Z]{1,3}[0-9]{1,4}|[A-Z][A-Z0-9]*(-[A-Z0-9]+)*)$'
    );
EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL; END $$;