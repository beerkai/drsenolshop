-- ═══════════════════════════════════════════════════════════════
-- Tanışma paketleri — SAHİP ÇALIŞTIRIR. Bu dosya migration değildir.
-- Şema değiştirmez. Uygulama kodu yayındayken çalıştırın; aksi halde
-- yılbaşı yüzdesi ve görsel yolları eski vitrinle uyuşmaz.
-- İndirim yazmaz (discount_price yalnız ilk eklemede NULL).
-- Tekrar çalıştırmak liste fiyatını ve siyah kutu görsellerini yeniler,
-- yönetimin sonradan seçtiği discount_price değerine dokunmaz.
-- ═══════════════════════════════════════════════════════════════

INSERT INTO public.categories (
  id, brand, slug, name, description, is_active, display_order, meta_title, meta_description
) VALUES (
  'b7a1c0de-1111-4000-8000-000000000001',
  'drsenol',
  'tanisma-paketleri',
  'Tanışma Paketleri',
  'Üç adet 355 g kavanoz, 1.065 g net. Altın petek desenli siyah kutu pakete dahildir.',
  true,
  40,
  'Tanışma Paketleri',
  'Klasik Tanışma Paketi ve Dağ ve Orman Tanışma Paketi. Her biri 3 × 355 g, siyah özel kutuda.'
)
ON CONFLICT (brand, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_active = true,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  updated_at = NOW();

INSERT INTO public.products (
  id, brand, slug, name, description, long_desc, short_desc,
  is_active, is_featured, base_price, tax_rate, sku, weight_grams,
  image_url, images, category_id, meta_title, meta_description,
  origin_location, default_variant_label, stock_quantity
) VALUES
(
  'b7a1c0de-1111-4000-8000-000000000011',
  'drsenol',
  'klasik-tanisma-paketi',
  'Klasik Tanışma Paketi',
  'Kahvaltı sofranızda üç bala yer açın. Kestane ve Ihlamur Balı, Çam Balı ve Süzme Çiçek Balı, her biri 355 gramlık kavanozlarda, altın petek desenli siyah özel kutuda bir araya geliyor.',
  'Kahvaltı sofranızda üç bala yer açın. Kestane ve Ihlamur Balı, Çam Balı ve Süzme Çiçek Balı, her biri 355 gramlık kavanozlarda, altın petek desenli siyah özel kutuda bir araya geliyor.',
  'Kahvaltı sofranızda üç bala yer açın. Kestane ve Ihlamur Balı, Çam Balı ve Süzme Çiçek Balı, her biri 355 gramlık kavanozlarda, altın petek desenli siyah özel kutuda bir araya geliyor.',
  true, false, 2700, 1, 'TANISMA-KLASIK-1065', 1065,
  '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-studyo-1200.webp',
  ARRAY[
    '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-studyo-1200.webp',
    '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-gun-isigi-1200.webp',
    '/paketler/siyah-kutu/shared/kutu-1200.webp'
  ],
  'b7a1c0de-1111-4000-8000-000000000001',
  'Klasik Tanışma Paketi',
  'Kahvaltı sofranızda üç bala yer açın. Kestane ve Ihlamur Balı, Çam Balı ve Süzme Çiçek Balı, her biri 355 gramlık kavanozlarda, altın petek desenli siyah özel kutuda bir araya geliyor.',
  'Saitabat / Bursa',
  '3 × 355 g',
  NULL
),
(
  'b7a1c0de-1111-4000-8000-000000000021',
  'drsenol',
  'dag-ve-orman-tanisma-paketi',
  'Dağ ve Orman Tanışma Paketi',
  'Dağ Balı, Kestane Balı ve Sedir Balı’nı yan yana tadın. Üç farklı balın rengini, kokusunu ve tadını kendi sofranızda karşılaştırın. Özel kutuda her çeşitten bir adet 355 gramlık kavanoz bulunur.',
  'Dağ Balı, Kestane Balı ve Sedir Balı’nı yan yana tadın. Üç farklı balın rengini, kokusunu ve tadını kendi sofranızda karşılaştırın. Özel kutuda her çeşitten bir adet 355 gramlık kavanoz bulunur.',
  'Dağ Balı, Kestane Balı ve Sedir Balı’nı yan yana tadın. Üç farklı balın rengini, kokusunu ve tadını kendi sofranızda karşılaştırın. Özel kutuda her çeşitten bir adet 355 gramlık kavanoz bulunur.',
  true, false, 4400, 1, 'TANISMA-DAG-ORMAN-1065', 1065,
  '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-studyo-1200.webp',
  ARRAY[
    '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-studyo-1200.webp',
    '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-gun-batimi-1200.webp',
    '/paketler/siyah-kutu/shared/kutu-1200.webp'
  ],
  'b7a1c0de-1111-4000-8000-000000000001',
  'Dağ ve Orman Tanışma Paketi',
  'Dağ Balı, Kestane Balı ve Sedir Balı’nı yan yana tadın. Üç farklı balın rengini, kokusunu ve tadını kendi sofranızda karşılaştırın. Özel kutuda her çeşitten bir adet 355 gramlık kavanoz bulunur.',
  'Saitabat / Bursa',
  '3 × 355 g',
  NULL
)
ON CONFLICT (brand, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  long_desc = EXCLUDED.long_desc,
  short_desc = EXCLUDED.short_desc,
  base_price = EXCLUDED.base_price,
  tax_rate = EXCLUDED.tax_rate,
  weight_grams = EXCLUDED.weight_grams,
  image_url = EXCLUDED.image_url,
  images = EXCLUDED.images,
  category_id = EXCLUDED.category_id,
  meta_title = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  default_variant_label = EXCLUDED.default_variant_label,
  is_active = true,
  updated_at = NOW();

INSERT INTO public.product_variants (
  id, product_id, variant_type, variant_value, label, sku,
  price, discount_price, weight_grams, stock_quantity, stock,
  is_default, is_active, display_order, images
)
SELECT
  v.id, v.product_id, v.variant_type, v.variant_value, v.label, v.sku,
  v.price, NULL, v.weight_grams, NULL, NULL,
  true, true, 0, v.images
FROM (VALUES
  (
    'b7a1c0de-1111-4000-8000-000000000012'::uuid,
    'b7a1c0de-1111-4000-8000-000000000011'::uuid,
    'Paket', '3 × 355 g', '3 × 355 g', 'TANISMA-KLASIK-1065',
    2700::numeric, 1065::numeric,
    ARRAY[
      '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-studyo-1200.webp',
      '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-gun-isigi-1200.webp',
      '/paketler/siyah-kutu/shared/kutu-1200.webp'
    ]::text[]
  ),
  (
    'b7a1c0de-1111-4000-8000-000000000022'::uuid,
    'b7a1c0de-1111-4000-8000-000000000021'::uuid,
    'Paket', '3 × 355 g', '3 × 355 g', 'TANISMA-DAG-ORMAN-1065',
    4400::numeric, 1065::numeric,
    ARRAY[
      '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-studyo-1200.webp',
      '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-gun-batimi-1200.webp',
      '/paketler/siyah-kutu/shared/kutu-1200.webp'
    ]::text[]
  )
) AS v(id, product_id, variant_type, variant_value, label, sku, price, weight_grams, images)
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_variants existing WHERE existing.product_id = v.product_id
);

UPDATE public.product_variants AS existing
SET
  price = src.price,
  label = src.label,
  variant_value = src.variant_value,
  weight_grams = src.weight_grams,
  images = src.images,
  is_active = true,
  updated_at = NOW()
FROM (VALUES
  ('b7a1c0de-1111-4000-8000-000000000011'::uuid, 2700::numeric, '3 × 355 g', 1065::numeric,
    ARRAY[
      '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-studyo-1200.webp',
      '/paketler/siyah-kutu/klasik-tanisma-paketi/klasik-gun-isigi-1200.webp',
      '/paketler/siyah-kutu/shared/kutu-1200.webp'
    ]::text[]),
  ('b7a1c0de-1111-4000-8000-000000000021'::uuid, 4400::numeric, '3 × 355 g', 1065::numeric,
    ARRAY[
      '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-studyo-1200.webp',
      '/paketler/siyah-kutu/dag-ve-orman-tanisma-paketi/dag-ve-orman-gun-batimi-1200.webp',
      '/paketler/siyah-kutu/shared/kutu-1200.webp'
    ]::text[])
) AS src(product_id, price, label, weight_grams, images)
WHERE existing.product_id = src.product_id
  AND existing.is_default IS TRUE;

-- Geri alma (sipariş kalemi yoksa):
-- DELETE FROM public.product_variants WHERE product_id IN (
--   'b7a1c0de-1111-4000-8000-000000000011',
--   'b7a1c0de-1111-4000-8000-000000000021'
-- );
-- DELETE FROM public.products WHERE slug IN ('klasik-tanisma-paketi', 'dag-ve-orman-tanisma-paketi');
-- DELETE FROM public.categories WHERE brand = 'drsenol' AND slug = 'tanisma-paketleri';
