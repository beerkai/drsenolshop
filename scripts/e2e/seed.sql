-- Yerel E2E tohum verisi — yalnız yerel test veritabanı (drsenol_e2e). Canlıya UYGULANMAZ.
-- Fiyatlar canlı vitrindeki örnekleri yansıtır (Kış Işığı: liste 11.300, raf 6.780).

TRUNCATE public.meta_capi_events, public.consent_records, public.order_items, public.orders,
  public.product_variants, public.products, public.categories RESTART IDENTITY CASCADE;

INSERT INTO public.categories (id, slug, name, brand, is_active, display_order) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'bal', 'Bal', 'drsenol', true, 1);

INSERT INTO public.products (id, slug, name, brand, is_active, category_id, base_price, tax_rate, stock_quantity, short_desc, display_order) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'kis-isigi-yilbasi', 'Kış Işığı', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 11300, 1, 20, 'Yılbaşı seçkisi', 1),
  ('a0000000-0000-4000-8000-000000000002', 'matcha-blend', 'Matcha Blend', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 1500, 1, 40, 'Matcha ve bal', 2),
  ('a0000000-0000-4000-8000-000000000003', 'superblend-5', 'Superblend 5', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 2100, 1, 15, 'Beşli karışım', 3),
  ('a0000000-0000-4000-8000-000000000004', 'klasik-tanisma-paketi', 'Klasik Tanışma Paketi', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 1890, 1, 15, 'Tanışma paketi', 4),
  ('a0000000-0000-4000-8000-000000000005', 'tukenen-urun', 'Tükenen Ürün', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 900, 1, 0, 'Stokta yok', 5),
  -- Klasik Tanışma Paketi bileşenleri (paket stoğu bunlardan hesaplanır)
  ('a0000000-0000-4000-8000-000000000011', 'kestane-ihlamur-bali', 'Kestane Ihlamur Balı', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 700, 1, 30, 'Bileşen', 11),
  ('a0000000-0000-4000-8000-000000000012', 'cam-bali', 'Çam Balı', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 650, 1, 30, 'Bileşen', 12),
  ('a0000000-0000-4000-8000-000000000013', 'cicek-bali', 'Çiçek Balı', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 600, 1, 30, 'Bileşen', 13),
  ('a0000000-0000-4000-8000-000000000020', 'kestane-bali', 'Kestane Balı', 'drsenol', true, 'c0000000-0000-4000-8000-000000000001', 2000, 1, 20, 'Çok varyantlı bal', 20);

INSERT INTO public.product_variants (id, product_id, label, variant_type, variant_value, price, discount_price, stock, stock_quantity, is_default, is_active, display_order, weight_grams) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '850 g', 'size', '850 g', 11300, 6780, 20, 20, true, true, 1, 850),
  ('b0000000-0000-4000-8000-000000000021', 'a0000000-0000-4000-8000-000000000002', '250 g', 'size', '250 g', 1500, NULL, 20, 20, true, true, 1, 250),
  ('b0000000-0000-4000-8000-000000000022', 'a0000000-0000-4000-8000-000000000002', '500 g', 'size', '500 g', 2700, NULL, 20, 20, false, true, 2, 500),
  ('b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', '5 x 50 g', 'size', '5 x 50 g', 2100, NULL, 15, 15, true, true, 1, 250),
  ('b0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000004', 'Paket', 'size', 'Paket', 1890, NULL, 15, 15, true, true, 1, 300),
  ('b0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000005', '450 g', 'size', '450 g', 900, NULL, 0, 0, true, true, 1, 450),
  ('b0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000011', '355 g', 'size', '355 g', 700, NULL, 30, 30, true, true, 1, 355),
  ('b0000000-0000-4000-8000-000000000012', 'a0000000-0000-4000-8000-000000000012', '355 g', 'size', '355 g', 650, NULL, 30, 30, true, true, 1, 355),
  ('b0000000-0000-4000-8000-000000000013', 'a0000000-0000-4000-8000-000000000013', '355 g', 'size', '355 g', 600, NULL, 30, 30, true, true, 1, 355),
  ('b0000000-0000-4000-8000-000000000031', 'a0000000-0000-4000-8000-000000000020', '355 g', 'size', '355 g', 2000, NULL, 10, 10, true, true, 1, 355),
  ('1be79887-99b8-4698-abfd-e43bbea81920', 'a0000000-0000-4000-8000-000000000020', '850 g', 'size', '850 g', 3900, NULL, 10, 10, false, true, 2, 850);
