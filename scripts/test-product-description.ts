/** npx tsx scripts/test-product-description.ts */
import { productDescriptionParagraphs } from '../src/lib/product-description'
import { productLd } from '../src/lib/jsonld'
import type { ProductWithRelations } from '../src/types'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const CSS_LEAK = /box-sizing|padding:\s*0|product-description\s*\{|\.eyebrow\s*\{|font-family|Cormorant|margin:\s*0/

/** Kış Işığı kaydındaki belge şekli — stil bloğu + asıl metin */
const KIS_ISIGI = `<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; font-family: 'Cormorant Garamond', serif; }
  .eyebrow { font-style: italic; letter-spacing: 3px; }
</style>
<div class="product-description">
  <p class="eyebrow">Signature Series</p>
  <h1>Kış Işığı – Yılbaşı Seçkisi</h1>
  <p class="subtitle">Yılbaşı Seçkisi · 4 kavanoz bir arada</p>
  <p class="description">Yılbaşı sofrası için dört farklı kavanoz seçtik. Matcha Blend ve Wild Saffron Blend’in bitkisel aromalarına Superblend 5 ve kestane ballı Vitalis Chestnut+ eşlik ediyor.</p>
  <p class="contents-label">Paket içeriği</p>
  <div class="contents-grid"><div class="content-item"><span class="dot"></span>Matcha Blend</div><div class="content-item"><span class="dot"></span>Wild Saffron Blend</div></div>
  <div class="features">
    <p>✦ Her kavanozdan bir adet</p>
    <p>✦ Paket siparişlerinde kargo ücretsizdir</p>
  </div>
</div>`

const paras = productDescriptionParagraphs(KIS_ISIGI)
const joined = paras.join('\n')
assert(paras.length > 0, 'açıklama paragrafları boş kalmamalı')
assert(!CSS_LEAK.test(joined), `CSS metni paragrafta kaldı: ${joined.slice(0, 180)}`)
assert(paras[0] === 'Signature Series', `ilk paragraf asıl etiket olmalı, gelen: ${paras[0]}`)
assert(paras.includes('Kış Işığı – Yılbaşı Seçkisi'), `başlık kendi satırında olmalı: ${joined}`)
assert(paras.includes('Yılbaşı Seçkisi · 4 kavanoz bir arada'), `alt başlık ayrı olmalı: ${joined}`)
assert(!paras.some((p) => p.includes('Seçkisi Yılbaşı')), 'başlık alt başlığa yapışmamalı')
assert(paras.includes('Matcha Blend'), 'ilk kavanoz kendi satırında')
assert(paras.includes('Wild Saffron Blend'), 'ikinci kavanoz kendi satırında')
assert(!paras.some((p) => p.includes('Matcha Blend') && p.includes('Her kavanozdan')), 'kavanoz adı sonraki nota yapışmamalı')
assert(joined.includes('Yılbaşı sofrası için dört farklı kavanoz seçtik.'), 'gövde cümlesi korunur')
assert(joined.includes('Paket siparişlerinde kargo ücretsizdir'), 'son not korunur')
assert(!paras.some((p) => p.includes('{') || p.includes('}')), 'süslü parantezli CSS kuralı kalmamalı')

const styled = productDescriptionParagraphs(
  '<STYLE type="text/css">.x { color: red; box-sizing: border-box; }</STYLE><p>Botanik Üçlü paketinde üç kavanoz yan yana durur.</p>',
)
assert(styled.length === 1, 'nitelikli style etiketi tek paragraf bırakır')
assert(styled[0].startsWith('Botanik Üçlü'), `metin başı korunur: ${styled[0]}`)
assert(!CSS_LEAK.test(styled.join(' ')), 'büyük harfli style bloğu sızmamalı')

const scripted = productDescriptionParagraphs(
  '<p>Orman İkilisi iki kavanozu bir arada sunar.</p><script>alert("box-sizing")</script>',
)
assert(scripted.length === 1 && scripted[0].includes('Orman İkilisi'), 'betik komşu metni silmemeli')
assert(!scripted.join(' ').includes('alert'), 'script gövdesi görünmemeli')

const commented = productDescriptionParagraphs(
  '<!-- .hidden { box-sizing: border-box; } --><p>Kovan İkilisi Superblend 3 ve Superblend 5 içerir.</p>',
)
assert(!CSS_LEAK.test(commented.join(' ')), 'yorum içindeki CSS görünmemeli')
assert(commented[0].includes('Superblend 3'), 'yorumdan sonraki cümle durur')

const plainHoney = productDescriptionParagraphs(
  '<p>Dr. Şenol Süzme Çiçek Balı, Türkiye\'nin farklı bölgelerindeki çiçek floralarından toplanan nektarlarla üretilir.</p><p>Açık rengi, hafif aroması ve akışkan yapısıyla öne çıkar.</p>',
)
assert(plainHoney.length === 2, `düz HTML iki paragraf kalmalı, gelen ${plainHoney.length}`)
assert(plainHoney[0].includes('Dr. Şenol'), 'kısaltma bölünmeden korunur')
assert(!plainHoney[0].includes('Açık rengi'), 'ikinci cümle ayrı paragrafta kalır')

const plain = productDescriptionParagraphs(
  'Sedir balı, sedir ormanlarının sınırlı çiçeklenmesinden gelen koyu ve aromatik bir baldır.',
)
assert(plain.length === 1, 'düz metin tek paragraf')
assert(!plain[0].includes('<'), 'düz metne etiket eklenmez')

const product = {
  id: 'd4a8b211-6e2f-4a91-b3c0-8f1e2d3c4b5e',
  slug: 'kis-isigi-yilbasi',
  name: 'Kış Işığı – Yılbaşı Seçkisi',
  ikas_id: null,
  description: KIS_ISIGI,
  metadata_title: null,
  metadata_description: 'Matcha Blend, Wild Saffron Blend, Superblend 5 ve Vitalis Chestnut+ — sınırlı süre yılbaşı seçkisi.',
  is_active: true,
  is_featured: true,
  badge: null,
  default_variant_label: null,
  compare_price: null,
  category_id: null,
  images: null,
  brand: 'Dr. Şenol',
  short_desc: 'Yeni yıla dört tatla.',
  long_desc: null,
  base_price: 11300,
  tax_rate: 1,
  sku: null,
  barcode: null,
  weight_grams: null,
  image_url: null,
  is_new: false,
  stock_quantity: 10,
  low_stock_threshold: 5,
  lab_report_url: null,
  lot_number: null,
  harvest_date: null,
  origin_location: null,
  certifications: null,
  lab_values: null,
  tags: null,
  meta_title: null,
  meta_description: null,
  view_count: 0,
  sale_count: 0,
  limited_batch_label: null,
  display_order: null,
  harvest_sort_order: null,
  featured_sort_order: null,
  created_at: '2026-12-16T00:00:00.000Z',
  updated_at: null,
  variants: [],
  category: null,
} as unknown as ProductWithRelations

const ld = productLd(product, Date.parse('2026-12-16T12:00:00+03:00'))
const ldDesc = String(ld.description ?? '')
assert(!CSS_LEAK.test(ldDesc), `JSON-LD açıklamasında CSS var: ${ldDesc.slice(0, 180)}`)
assert(ldDesc.includes('Signature Series'), 'JSON-LD asıl metinle başlar')
assert(ldDesc.includes('Kış Işığı – Yılbaşı Seçkisi'), 'JSON-LD başlığı korur')
assert(ldDesc.includes('Yılbaşı Seçkisi · 4 kavanoz bir arada'), 'JSON-LD alt başlığı korur')
assert(!ldDesc.includes('Seçkisi Yılbaşı'), 'JSON-LD başlığı alt başlığa yapışmamalı')
assert(!ldDesc.includes('Matcha Blend Wild Saffron'), 'JSON-LD kavanoz adları yapışmamalı')
assert(ldDesc.includes('Yılbaşı sofrası için dört farklı kavanoz seçtik.'), 'JSON-LD gövdeyi korur')
assert(!ldDesc.includes('<style'), 'JSON-LD ham etiket taşımaz')

console.log('product description: CSS stripped, copy preserved, JSON-LD clean')
