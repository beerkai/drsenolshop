-- Ürün bazında sahip tarafından yazılan sınırlı parti / özel hasat notu.
-- Boş bırakılır. Kod bu metni uydurmaz; vitrin yalnız doluysa gösterir.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS limited_batch_label TEXT;
