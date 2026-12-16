-- Signature Series paketleri (2026-12-16) — Berkay tarafından Supabase SQL Editor
-- Idempotent; canlıya almadan önce görselleri CDN products bucket'a yükleyin.
--
-- Fiyat notu (uygulama kodu):
--   Botanik / Kovan / Orman / 7-in-1: DB discount_price kampanya dönemi indirimidir;
--   31 Ara 2026 23:59:59 +03 sonrası storefront + sepet + sipariş src/lib/signature-bundle-pricing.ts
--   ile yalnızca liste fiyatını kullanır (discount_price NULL gibi davranır).
--   Liste fiyatları: 7-in-1 18.400 | Botanik 6.700 | Kovan 5.800 | Orman 5.900 TL.
--   Kış Işığı: %40 shelf 31 Oca 2027 23:59:59 +03'e kadar (kod); sonra listeleme kapanır.
--
-- İsteğe bağlı (1 Oca 2027+): dört pakette DB discount_price temizliği (raporlama için):
/*
UPDATE product_variants SET discount_price = NULL, updated_at = NOW()
WHERE product_id IN (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d'
);
*/
BEGIN;

-- signature-collection-7-in-1
INSERT INTO products (
  id, slug, name, description, short_desc, category_id, images, metadata_title, metadata_description, brand, tax_rate, is_active, is_featured, stock_quantity
) VALUES (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a',
  'signature-collection-7-in-1',
  'Signature Collection 7-in-1',
  '<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: ''Cormorant Garamond'', serif; color: #2c2c1e; }
  .eyebrow { font-style: italic; font-size: 13px; letter-spacing: 3px; color: #c8a400; text-transform: uppercase; margin-bottom: 14px; }
  h1 { font-size: 32px; color: #1a2e1a; line-height: 1.15; margin-bottom: 6px; font-weight: 400; }
  .subtitle { font-style: italic; font-size: 17px; color: #7a6e58; margin-bottom: 24px; }
  .description { font-size: 18px; line-height: 1.85; color: #3a3328; font-weight: 300; margin-bottom: 28px; }
  .contents-label { font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: #1a2e1a; margin-bottom: 14px; }
  .contents-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #e0d8c8; margin-bottom: 28px; }
  .content-item { padding: 12px 18px; border-bottom: 1px solid #e0d8c8; font-size: 15px; display: flex; align-items: center; gap: 10px; }
  .content-item:nth-child(odd) { border-right: 1px solid #e0d8c8; }
  .dot { width: 5px; height: 5px; background: #c8a400; border-radius: 50%; flex-shrink: 0; }
  .features { font-size: 15px; line-height: 1.6; color: #3a3328; }
  </style>
  <div class="product-description">
    <p class="eyebrow">Signature Series</p>
    <h1>Signature Collection 7-in-1</h1>
    <p class="subtitle">7 Kavanoz Bir Arada · 7 kavanoz bir arada</p>
    <p class="description">Matcha Blend’in katılmasıyla Signature Collection yedi çeşide ulaştı. Üç botanik karışımı, iki Superblend’i, Vitalis Chestnut+ ve Highland Propolis’i bir arada deneyin.</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid"><div class="content-item"><span class="dot"></span>Vitalis Chestnut+</div><div class="content-item"><span class="dot"></span>Superblend 3</div><div class="content-item"><span class="dot"></span>Highland Propolis</div><div class="content-item"><span class="dot"></span>Ginger & Flora</div><div class="content-item"><span class="dot"></span>Matcha Blend</div><div class="content-item"><span class="dot"></span>Wild Saffron Blend</div><div class="content-item"><span class="dot"></span>Superblend 5</div></div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
    </div>
  </div>',
  'Yedi imza, tek koleksiyon.',
  COALESCE((SELECT id FROM categories WHERE slug = 'signature' AND brand = 'drsenol' LIMIT 1), (SELECT id FROM categories WHERE slug = 'ari-urunleri-karisimlar' AND brand = 'drsenol' LIMIT 1)),
  ARRAY['signature-collection-7-in-1/1.webp','signature-collection-7-in-1/2.webp','signature-collection-7-in-1/3.webp','signature-collection-7-in-1/4.webp','signature-collection-7-in-1/5.webp','signature-collection-7-in-1/6.webp'],
  'Signature Collection 7-in-1 | 7 Kavanoz Bir Arada',
  'Vitalis Chestnut+, Superblend 3 ve 5, Highland Propolis, Ginger & Flora, Matcha Blend ve Wild Saffron Blend — yedi imza karışım tek pakette. Ücretsiz kargo.',
  'drsenol', 1, true, true, 100
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  short_desc = EXCLUDED.short_desc,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  metadata_title = EXCLUDED.metadata_title,
  metadata_description = EXCLUDED.metadata_description,
  is_active = true,
  stock_quantity = 100;

INSERT INTO product_variants (
  id, product_id, variant_type, variant_value, sku, price, discount_price, stock_quantity, is_active, is_default, display_order
) VALUES (
  'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6b',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a',
  'Standart', 'Standart', 'SIG-PACK-7IN1-2026',
  18400, 12880, 100, true, true, 0
) ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = true;

-- botanik-uclu
INSERT INTO products (
  id, slug, name, description, short_desc, category_id, images, metadata_title, metadata_description, brand, tax_rate, is_active, is_featured, stock_quantity
) VALUES (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b',
  'botanik-uclu',
  'Botanik Üçlü',
  '<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: ''Cormorant Garamond'', serif; color: #2c2c1e; }
  .eyebrow { font-style: italic; font-size: 13px; letter-spacing: 3px; color: #c8a400; text-transform: uppercase; margin-bottom: 14px; }
  h1 { font-size: 32px; color: #1a2e1a; line-height: 1.15; margin-bottom: 6px; font-weight: 400; }
  .subtitle { font-style: italic; font-size: 17px; color: #7a6e58; margin-bottom: 24px; }
  .description { font-size: 18px; line-height: 1.85; color: #3a3328; font-weight: 300; margin-bottom: 28px; }
  .contents-label { font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: #1a2e1a; margin-bottom: 14px; }
  .contents-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #e0d8c8; margin-bottom: 28px; }
  .content-item { padding: 12px 18px; border-bottom: 1px solid #e0d8c8; font-size: 15px; display: flex; align-items: center; gap: 10px; }
  .content-item:nth-child(odd) { border-right: 1px solid #e0d8c8; }
  .dot { width: 5px; height: 5px; background: #c8a400; border-radius: 50%; flex-shrink: 0; }
  .features { font-size: 15px; line-height: 1.6; color: #3a3328; }
  </style>
  <div class="product-description">
    <p class="eyebrow">Signature Series</p>
    <h1>Botanik Üçlü</h1>
    <p class="subtitle">Matcha, Zencefil ve Safran · 3 kavanoz bir arada</p>
    <p class="description">İki çiçek balı karışımıyla başlayın. Matcha Blend’in hafif otsu tadını Ginger & Flora’nın zencefilli aromasıyla karşılaştırın. Tadıma kekik balı ve safranı buluşturan Wild Saffron Blend ile devam edin.</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid"><div class="content-item"><span class="dot"></span>Matcha Blend</div><div class="content-item"><span class="dot"></span>Ginger & Flora</div><div class="content-item"><span class="dot"></span>Wild Saffron Blend</div></div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
    </div>
  </div>',
  'Üç bitki, üç ayrı tat.',
  COALESCE((SELECT id FROM categories WHERE slug = 'signature' AND brand = 'drsenol' LIMIT 1), (SELECT id FROM categories WHERE slug = 'ari-urunleri-karisimlar' AND brand = 'drsenol' LIMIT 1)),
  ARRAY['botanik-uclu/1.webp','botanik-uclu/2.webp','botanik-uclu/3.webp','botanik-uclu/4.webp'],
  'Botanik Üçlü | Matcha, Zencefil ve Safran',
  'Matcha Blend, Ginger & Flora ve Wild Saffron Blend — üç botanik karışımı tek pakette. Signature Series.',
  'drsenol', 1, true, true, 100
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  short_desc = EXCLUDED.short_desc,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  metadata_title = EXCLUDED.metadata_title,
  metadata_description = EXCLUDED.metadata_description,
  is_active = true,
  stock_quantity = 100;

INSERT INTO product_variants (
  id, product_id, variant_type, variant_value, sku, price, discount_price, stock_quantity, is_active, is_default, display_order
) VALUES (
  'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6c',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b',
  'Standart', 'Standart', 'SIG-PACK-BOTANIK-3',
  6700, 4690, 100, true, true, 0
) ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = true;

-- kovan-ikilisi
INSERT INTO products (
  id, slug, name, description, short_desc, category_id, images, metadata_title, metadata_description, brand, tax_rate, is_active, is_featured, stock_quantity
) VALUES (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c',
  'kovan-ikilisi',
  'Kovan İkilisi',
  '<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: ''Cormorant Garamond'', serif; color: #2c2c1e; }
  .eyebrow { font-style: italic; font-size: 13px; letter-spacing: 3px; color: #c8a400; text-transform: uppercase; margin-bottom: 14px; }
  h1 { font-size: 32px; color: #1a2e1a; line-height: 1.15; margin-bottom: 6px; font-weight: 400; }
  .subtitle { font-style: italic; font-size: 17px; color: #7a6e58; margin-bottom: 24px; }
  .description { font-size: 18px; line-height: 1.85; color: #3a3328; font-weight: 300; margin-bottom: 28px; }
  .contents-label { font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: #1a2e1a; margin-bottom: 14px; }
  .contents-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #e0d8c8; margin-bottom: 28px; }
  .content-item { padding: 12px 18px; border-bottom: 1px solid #e0d8c8; font-size: 15px; display: flex; align-items: center; gap: 10px; }
  .content-item:nth-child(odd) { border-right: 1px solid #e0d8c8; }
  .dot { width: 5px; height: 5px; background: #c8a400; border-radius: 50%; flex-shrink: 0; }
  .features { font-size: 15px; line-height: 1.6; color: #3a3328; }
  </style>
  <div class="product-description">
    <p class="eyebrow">Signature Series</p>
    <h1>Kovan İkilisi</h1>
    <p class="subtitle">Superblend 3 ve Superblend 5 · 2 kavanoz bir arada</p>
    <p class="description">Superblend 3’te ham bal, polen ve arı sütü bir arada. Superblend 5 aynı üç bileşene propolis ve arı ekmeğini ekliyor. İki tarifi yan yana tatmak isteyenler için.</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid"><div class="content-item"><span class="dot"></span>Superblend 3</div><div class="content-item"><span class="dot"></span>Superblend 5</div></div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
    </div>
  </div>',
  'Üçten beşe.',
  COALESCE((SELECT id FROM categories WHERE slug = 'signature' AND brand = 'drsenol' LIMIT 1), (SELECT id FROM categories WHERE slug = 'ari-urunleri-karisimlar' AND brand = 'drsenol' LIMIT 1)),
  ARRAY['kovan-ikilisi/1.webp','kovan-ikilisi/2.webp','kovan-ikilisi/3.webp','kovan-ikilisi/4.webp'],
  'Kovan İkilisi | Superblend 3 ve Superblend 5',
  'Superblend 3 ile Superblend 5 yan yana — kovanın üçlü ve beşli formülleri.',
  'drsenol', 1, true, true, 100
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  short_desc = EXCLUDED.short_desc,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  metadata_title = EXCLUDED.metadata_title,
  metadata_description = EXCLUDED.metadata_description,
  is_active = true,
  stock_quantity = 100;

INSERT INTO product_variants (
  id, product_id, variant_type, variant_value, sku, price, discount_price, stock_quantity, is_active, is_default, display_order
) VALUES (
  'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6d',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c',
  'Standart', 'Standart', 'SIG-PACK-KOVAN-2',
  5800, 4060, 100, true, true, 0
) ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = true;

-- orman-ikilisi
INSERT INTO products (
  id, slug, name, description, short_desc, category_id, images, metadata_title, metadata_description, brand, tax_rate, is_active, is_featured, stock_quantity
) VALUES (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d',
  'orman-ikilisi',
  'Orman İkilisi',
  '<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: ''Cormorant Garamond'', serif; color: #2c2c1e; }
  .eyebrow { font-style: italic; font-size: 13px; letter-spacing: 3px; color: #c8a400; text-transform: uppercase; margin-bottom: 14px; }
  h1 { font-size: 32px; color: #1a2e1a; line-height: 1.15; margin-bottom: 6px; font-weight: 400; }
  .subtitle { font-style: italic; font-size: 17px; color: #7a6e58; margin-bottom: 24px; }
  .description { font-size: 18px; line-height: 1.85; color: #3a3328; font-weight: 300; margin-bottom: 28px; }
  .contents-label { font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: #1a2e1a; margin-bottom: 14px; }
  .contents-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #e0d8c8; margin-bottom: 28px; }
  .content-item { padding: 12px 18px; border-bottom: 1px solid #e0d8c8; font-size: 15px; display: flex; align-items: center; gap: 10px; }
  .content-item:nth-child(odd) { border-right: 1px solid #e0d8c8; }
  .dot { width: 5px; height: 5px; background: #c8a400; border-radius: 50%; flex-shrink: 0; }
  .features { font-size: 15px; line-height: 1.6; color: #3a3328; }
  </style>
  <div class="product-description">
    <p class="eyebrow">Signature Series</p>
    <h1>Orman İkilisi</h1>
    <p class="subtitle">Kestane ve Dağ Balı Karışımları · 2 kavanoz bir arada</p>
    <p class="description">Vitalis Chestnut+’ta kestane balına arı sütü eşlik ediyor. Highland Propolis’te ise dağ balı propolisle buluşuyor. İki farklı balın karakterini aynı sofrada keşfedin.</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid"><div class="content-item"><span class="dot"></span>Vitalis Chestnut+</div><div class="content-item"><span class="dot"></span>Highland Propolis</div></div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
    </div>
  </div>',
  'Kestaneden yaylaya.',
  COALESCE((SELECT id FROM categories WHERE slug = 'signature' AND brand = 'drsenol' LIMIT 1), (SELECT id FROM categories WHERE slug = 'ari-urunleri-karisimlar' AND brand = 'drsenol' LIMIT 1)),
  ARRAY['orman-ikilisi/1.webp','orman-ikilisi/2.webp','orman-ikilisi/3.webp','orman-ikilisi/4.webp'],
  'Orman İkilisi | Vitalis Chestnut+ ve Highland Propolis',
  'Kestane ve dağ balı karakterleri — Vitalis Chestnut+ ile Highland Propolis bir arada.',
  'drsenol', 1, true, true, 100
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  short_desc = EXCLUDED.short_desc,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  metadata_title = EXCLUDED.metadata_title,
  metadata_description = EXCLUDED.metadata_description,
  is_active = true,
  stock_quantity = 100;

INSERT INTO product_variants (
  id, product_id, variant_type, variant_value, sku, price, discount_price, stock_quantity, is_active, is_default, display_order
) VALUES (
  'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6e',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d',
  'Standart', 'Standart', 'SIG-PACK-ORMAN-2',
  5900, 4130, 100, true, true, 0
) ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = true;

-- kis-isigi-yilbasi
INSERT INTO products (
  id, slug, name, description, short_desc, category_id, images, metadata_title, metadata_description, brand, tax_rate, is_active, is_featured, stock_quantity
) VALUES (
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e',
  'kis-isigi-yilbasi',
  'Kış Işığı – Yılbaşı Seçkisi',
  '<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: ''Cormorant Garamond'', serif; color: #2c2c1e; }
  .eyebrow { font-style: italic; font-size: 13px; letter-spacing: 3px; color: #c8a400; text-transform: uppercase; margin-bottom: 14px; }
  h1 { font-size: 32px; color: #1a2e1a; line-height: 1.15; margin-bottom: 6px; font-weight: 400; }
  .subtitle { font-style: italic; font-size: 17px; color: #7a6e58; margin-bottom: 24px; }
  .description { font-size: 18px; line-height: 1.85; color: #3a3328; font-weight: 300; margin-bottom: 28px; }
  .contents-label { font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: #1a2e1a; margin-bottom: 14px; }
  .contents-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border: 1px solid #e0d8c8; margin-bottom: 28px; }
  .content-item { padding: 12px 18px; border-bottom: 1px solid #e0d8c8; font-size: 15px; display: flex; align-items: center; gap: 10px; }
  .content-item:nth-child(odd) { border-right: 1px solid #e0d8c8; }
  .dot { width: 5px; height: 5px; background: #c8a400; border-radius: 50%; flex-shrink: 0; }
  .features { font-size: 15px; line-height: 1.6; color: #3a3328; }
  </style>
  <div class="product-description">
    <p class="eyebrow">Signature Series</p>
    <h1>Kış Işığı – Yılbaşı Seçkisi</h1>
    <p class="subtitle">Yılbaşı Seçkisi · 4 kavanoz bir arada</p>
    <p class="description">Yılbaşı sofrası için dört farklı kavanoz seçtik. Matcha Blend ve Wild Saffron Blend’in bitkisel aromalarına Superblend 5 ve kestane ballı Vitalis Chestnut+ eşlik ediyor. Bu dörtlü yalnızca yılbaşı döneminde sunulacak.</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid"><div class="content-item"><span class="dot"></span>Matcha Blend</div><div class="content-item"><span class="dot"></span>Wild Saffron Blend</div><div class="content-item"><span class="dot"></span>Superblend 5</div><div class="content-item"><span class="dot"></span>Vitalis Chestnut+</div></div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
    </div>
  </div>',
  'Yeni yıla dört tatla.',
  COALESCE((SELECT id FROM categories WHERE slug = 'signature' AND brand = 'drsenol' LIMIT 1), (SELECT id FROM categories WHERE slug = 'ari-urunleri-karisimlar' AND brand = 'drsenol' LIMIT 1)),
  ARRAY['kis-isigi-yilbasi/1.webp','kis-isigi-yilbasi/2.webp','kis-isigi-yilbasi/3.webp','kis-isigi-yilbasi/4.webp'],
  'Kış Işığı – Yılbaşı Seçkisi | 4 Kavanoz',
  'Matcha Blend, Wild Saffron Blend, Superblend 5 ve Vitalis Chestnut+ — sınırlı süre yılbaşı seçkisi.',
  'drsenol', 1, true, true, 100
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  short_desc = EXCLUDED.short_desc,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  metadata_title = EXCLUDED.metadata_title,
  metadata_description = EXCLUDED.metadata_description,
  is_active = true,
  stock_quantity = 100;

INSERT INTO product_variants (
  id, product_id, variant_type, variant_value, sku, price, discount_price, stock_quantity, is_active, is_default, display_order
) VALUES (
  'e5b9c322-7f30-5b02-c4d1-9a2f3e4d5c6f',
  'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e',
  'Standart', 'Standart', 'SIG-PACK-KIS-ISIGI-2026',
  11300, 6780, 100, true, true, 0
) ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  is_active = true;

-- Eski 6lı paket: yayından kaldır (sipariş geçmişi korunur)
UPDATE products SET is_active = false, updated_at = NOW()
  WHERE id = '01aa86f6-65ac-487e-a77a-dbf5d6f25d78' OR slug = 'signature-collection-6-in-1';

UPDATE product_variants SET is_active = false, updated_at = NOW()
  WHERE product_id = '01aa86f6-65ac-487e-a77a-dbf5d6f25d78';

COMMIT;

-- ROLLBACK (gerekirse):
/*
BEGIN;
DELETE FROM product_variants WHERE product_id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a';
DELETE FROM products WHERE id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5a';
DELETE FROM product_variants WHERE product_id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b';
DELETE FROM products WHERE id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5b';
DELETE FROM product_variants WHERE product_id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c';
DELETE FROM products WHERE id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5c';
DELETE FROM product_variants WHERE product_id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d';
DELETE FROM products WHERE id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5d';
DELETE FROM product_variants WHERE product_id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e';
DELETE FROM products WHERE id = 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e';
UPDATE products SET is_active = true WHERE id = '01aa86f6-65ac-487e-a77a-dbf5d6f25d78';
UPDATE product_variants SET is_active = true WHERE product_id = '01aa86f6-65ac-487e-a77a-dbf5d6f25d78';
COMMIT;
*/