-- 0038_links_page_settings_seed.sql — Opsiyonel /links vitrin varsayılanı
-- CANLIYA OTOMATİK UYGULANMAZ: Sahip Supabase SQL Editor'de çalıştırabilir.
-- Kod, kayıt yokken dört varsayılan ürünle güvenli düşer.

INSERT INTO public.site_settings (brand, key, value)
VALUES (
  'drsenol',
  'links_page',
  jsonb_build_object(
    'sectionTitle', 'Videoda gördüklerin',
    'maxItems', 8,
    'hideOutOfStock', false,
    'items', jsonb_build_array(
      jsonb_build_object('slug', 'matcha-blend', 'subtitle', 'Hafif otsu · Çiçek balı ve matcha'),
      jsonb_build_object('slug', 'kestane-bali', 'subtitle', 'Yoğun aromalı · Hafif buruk'),
      jsonb_build_object('slug', 'superblend-5', 'subtitle', 'Beş farklı arı ürünü'),
      jsonb_build_object('slug', 'klasik-tanisma-paketi', 'subtitle', 'Üç farklı bal')
    )
  )
)
ON CONFLICT (brand, key) DO NOTHING;