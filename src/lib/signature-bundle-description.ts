// ═══════════════════════════════════════════════════════════════
// Signature paket ürün açıklaması HTML — DB insert ile uyumlu
// ═══════════════════════════════════════════════════════════════

import type { SignatureBundleDefinition } from '@/lib/signature-bundles'

export function buildSignatureBundleDescriptionHtml(def: SignatureBundleDefinition): string {
  const items = def.components.map((c) => `<div class="content-item"><span class="dot"></span>${c.name}</div>`).join('')
  const jarLine = `${def.jarCount} kavanoz bir arada`

  return `<meta charset="UTF-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  .product-description { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e0d8c8; padding: 52px 56px; position: relative; font-family: 'Cormorant Garamond', serif; color: #2c2c1e; }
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
    <h1>${def.name}</h1>
    <p class="subtitle">${def.subtitle}</p>
    <p class="description">${def.description}</p>
    <p class="contents-label">Paket içeriği</p>
    <div class="contents-grid">${items}</div>
    <div class="features">
      <p>✦ Her kavanozdan bir adet</p>
      <p>✦ Liste fiyatı bileşen toplamına göredir; paket indirimi ödeme adımında uygulanır</p>
      <p>✦ ${def.jarCount > 1 ? 'Paket siparişlerinde kargo ücretsizdir' : ''}</p>
    </div>
  </div>`
}