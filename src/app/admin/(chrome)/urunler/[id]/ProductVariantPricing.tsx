'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { CatalogDiscountIndex } from '@/lib/catalog-discounts-types'
import { resolveBestCatalogOffer } from '@/lib/catalog-discounts'
import { roundMoney } from '@/lib/campaign'
import type { ProductWithRelations, ProductVariant } from '@/types'
import { formatPrice, getVariantLabel, getVariantPrice } from '@/types'

export type VariantPriceDraft = Record<string, { price: string; discount_price: string }>

type DiscountPreset =
  | 'none'
  | 'p10'
  | 'p15'
  | 'p20'
  | 'p25'
  | 'p30'
  | 'custom'
  | 'fixed'

const PRESETS: { id: DiscountPreset; label: string }[] = [
  { id: 'none', label: 'Yok' },
  { id: 'p10', label: '%10' },
  { id: 'p15', label: '%15' },
  { id: 'p20', label: '%20' },
  { id: 'p25', label: '%25' },
  { id: 'p30', label: '%30' },
  { id: 'custom', label: 'Özel %' },
  { id: 'fixed', label: 'Sabit TL' },
]

function shelfFromPreset(list: number, preset: DiscountPreset, customPct: number, fixedOff: number): number | null {
  if (list <= 0) return null
  if (preset === 'none') return null
  const pctMap: Record<string, number> = { p10: 10, p15: 15, p20: 20, p25: 25, p30: 30 }
  if (preset in pctMap) {
    return roundMoney((list * (100 - pctMap[preset]!)) / 100)
  }
  if (preset === 'custom') {
    const p = Math.min(100, Math.max(0, customPct))
    return roundMoney((list * (100 - p)) / 100)
  }
  if (preset === 'fixed') {
    return roundMoney(Math.max(0, list - fixedOff))
  }
  return null
}

export function buildInitialVariantPrices(product: ProductWithRelations): VariantPriceDraft {
  const initial: VariantPriceDraft = {}
  for (const v of product.variants ?? []) {
    initial[v.id] = {
      price: v.price != null ? String(v.price) : '',
      discount_price:
        v.discount_price != null && v.discount_price !== undefined ? String(v.discount_price) : '',
    }
  }
  return initial
}

export default function ProductVariantPricing({
  product,
  catalogIndex,
  hasVariants,
  basePrice,
  onBasePriceChange,
  taxRate,
  onTaxRateChange,
  variantPrices,
  onVariantPricesChange,
  variantStocks,
  onVariantStockChange,
  stockQuantity,
  onStockQuantityChange,
}: {
  product: ProductWithRelations
  catalogIndex: CatalogDiscountIndex | null
  hasVariants: boolean
  basePrice: string
  onBasePriceChange: (v: string) => void
  taxRate: string
  onTaxRateChange: (v: string) => void
  variantPrices: VariantPriceDraft
  onVariantPricesChange: (next: VariantPriceDraft) => void
  variantStocks: Record<string, string>
  onVariantStockChange: (variantId: string, value: string) => void
  stockQuantity: string
  onStockQuantityChange: (v: string) => void
}) {
  const [preset, setPreset] = useState<DiscountPreset>('none')
  const [customPct, setCustomPct] = useState('15')
  const [fixedOff, setFixedOff] = useState('100')

  const catalogOffer = useMemo(() => {
    if (!hasVariants || !catalogIndex?.loadedFromDb) return null
    const first = product.variants?.[0]
    if (!first) return null
    const list = Number(variantPrices[first.id]?.price ?? first.price ?? 0)
    if (!Number.isFinite(list) || list <= 0) return null
    return resolveBestCatalogOffer(list, Date.now(), product.id, product.category_id, catalogIndex)
  }, [catalogIndex, hasVariants, product, variantPrices])

  function applyPresetToAll(nextPreset: DiscountPreset) {
    setPreset(nextPreset)
    if (!hasVariants) return
    const next = { ...variantPrices }
    for (const v of product.variants ?? []) {
      const list = Number(next[v.id]?.price ?? v.price ?? 0)
      if (!Number.isFinite(list) || list <= 0) continue
      const shelf = shelfFromPreset(
        list,
        nextPreset,
        Number(customPct),
        Number(fixedOff),
      )
      next[v.id] = {
        ...next[v.id],
        price: next[v.id]?.price ?? String(list),
        discount_price: shelf === null ? '' : String(shelf),
      }
    }
    onVariantPricesChange(next)
  }

  function updateVariantField(variantId: string, field: 'price' | 'discount_price', raw: string) {
    onVariantPricesChange({
      ...variantPrices,
      [variantId]: {
        price: variantPrices[variantId]?.price ?? '',
        discount_price: variantPrices[variantId]?.discount_price ?? '',
        [field]: raw,
      },
    })
  }

  function customerQuote(v: ProductVariant): string {
    const draft = variantPrices[v.id]
    const price = Number(draft?.price ?? v.price ?? 0)
    const dpRaw = draft?.discount_price ?? ''
    const discount_price = dpRaw === '' ? null : Number(dpRaw)
    const mockVariant = {
      ...v,
      price,
      discount_price: Number.isFinite(discount_price) ? discount_price : null,
    }
    const q = getVariantPrice(mockVariant, Date.now(), product.slug, {
      productId: product.id,
      categoryId: product.category_id,
      catalogIndex,
    })
    return formatPrice(q.current)
  }

  return (
    <>
      <style>{`
        .pv-pricing-chip {
          border: 1px solid var(--ad-line);
          background: var(--ad-surface-2);
          color: var(--ad-fg-muted);
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 13px;
          font-family: var(--ad-font-num), monospace;
          cursor: pointer;
        }
        .pv-pricing-chip.is-active {
          border-color: var(--ad-gold);
          background: color-mix(in srgb, var(--ad-gold) 14%, var(--ad-surface));
          color: var(--ad-fg);
          font-weight: 600;
        }
        .pv-variant-table-desktop { display: block; }
        .pv-variant-cards-mobile { display: none; }
        @media (max-width: 640px) {
          .pv-variant-table-desktop { display: none !important; }
          .pv-variant-cards-mobile { display: flex !important; flex-direction: column; gap: 12px; }
        }
        .pv-variant-card {
          border: 1px solid var(--ad-line-faint);
          border-radius: var(--ad-radius-lg);
          padding: 14px 16px;
          background: var(--ad-surface);
        }
        .pv-pricing-card .pn-table-wrap {
          margin: 0;
          border-radius: var(--ad-radius-lg);
          overflow-x: auto;
          max-width: 100%;
        }
        .pv-pricing-card .pn-table { min-width: 640px; width: 100%; }
      `}</style>

      <div className="pn-card pv-pricing-card">
        <p className="pn-eyebrow" style={{ marginBottom: 12 }}>
          Fiyat & KDV
        </p>

        {hasVariants ? (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--ad-radius-md)',
              border: '1px solid var(--ad-line)',
              background: 'var(--ad-surface-2)',
              fontSize: 13,
              lineHeight: 1.45,
              marginBottom: 16,
            }}
          >
            <strong>Varyantlı ürün.</strong> Müşteri fiyatı varyant satırlarından gelir. Temel fiyat bu
            ekranda gösterilmez.
          </div>
        ) : (
          <div style={{ marginBottom: 16 }}>
            <label className="pn-label">Liste fiyatı (TL)</label>
            <input
              type="number"
              step="0.01"
              value={basePrice}
              onChange={(e) => onBasePriceChange(e.target.value)}
              className="pn-input"
            />
          </div>
        )}

        {hasVariants ? (
          <div style={{ marginBottom: 16 }}>
            <label className="pn-label">Ürün indirimi (tüm varyantlar)</label>
            <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginBottom: 8 }}>
              Raf fiyatı (discount_price). Kampanya varken müşteri daha düşük olanı görür; üst üste binmez.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={['pv-pricing-chip', preset === p.id ? 'is-active' : ''].filter(Boolean).join(' ')}
                  onClick={() => applyPresetToAll(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {(preset === 'custom' || preset === 'fixed') && (
              <div style={{ marginTop: 10, maxWidth: 160 }}>
                <label className="pn-label">{preset === 'custom' ? 'Özel yüzde' : 'İndirim (TL)'}</label>
                <input
                  type="number"
                  className="pn-input"
                  value={preset === 'custom' ? customPct : fixedOff}
                  onChange={(e) =>
                    preset === 'custom' ? setCustomPct(e.target.value) : setFixedOff(e.target.value)
                  }
                  onBlur={() => applyPresetToAll(preset)}
                />
              </div>
            )}
            {catalogOffer ? (
              <div
                style={{
                  marginTop: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--ad-radius-md)',
                  border: '1px solid color-mix(in srgb, var(--ad-gold) 35%, var(--ad-line))',
                  background: 'color-mix(in srgb, var(--ad-gold) 8%, var(--ad-surface))',
                  fontSize: 13,
                }}
              >
                <span
                  className="pn-badge"
                  style={{
                    marginRight: 8,
                    background: 'var(--ad-success-faint)',
                    color: 'var(--ad-success)',
                  }}
                >
                  Kampanyadan
                </span>
                {catalogOffer.label} aktif.{' '}
                <Link href="/admin/indirimler" style={{ color: 'var(--ad-gold-deep)', fontWeight: 600 }}>
                  İndirimler →
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        <div style={{ maxWidth: 200 }}>
          <label className="pn-label">KDV oranı (%)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={taxRate}
            onChange={(e) => onTaxRateChange(e.target.value)}
            className="pn-input"
          />
          <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginTop: 4 }}>
            Gıda: 1 · Kozmetik: 20 · Fiyatlar KDV dahil.
          </p>
        </div>
      </div>

      {hasVariants ? (
        <div className="pn-card pv-pricing-card" style={{ gridColumn: '1 / -1' }}>
          <p className="pn-eyebrow" style={{ marginBottom: 16 }}>
            Varyantlar
          </p>
          <div className="pv-variant-table-desktop">
            <div className="pn-table-wrap">
              <table className="pn-table">
                <thead>
                  <tr>
                    <th>Etiket</th>
                    <th className="is-right">Liste (TL)</th>
                    <th className="is-right">Raf / indirimli</th>
                    <th className="is-right">Müşteri görür</th>
                    <th className="is-right">Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {(product.variants ?? []).map((v) => (
                    <tr key={v.id}>
                      <td>{getVariantLabel(v)}</td>
                      <td className="is-right">
                        <input
                          type="number"
                          step="0.01"
                          className="pn-input"
                          style={{ width: 96, textAlign: 'right' }}
                          value={variantPrices[v.id]?.price ?? ''}
                          onChange={(e) => updateVariantField(v.id, 'price', e.target.value)}
                        />
                      </td>
                      <td className="is-right">
                        <input
                          type="number"
                          step="0.01"
                          className="pn-input"
                          style={{ width: 96, textAlign: 'right' }}
                          value={variantPrices[v.id]?.discount_price ?? ''}
                          onChange={(e) => updateVariantField(v.id, 'discount_price', e.target.value)}
                          placeholder="—"
                        />
                      </td>
                      <td className="is-right">
                        <span className="pn-mono" style={{ color: 'var(--ad-success)', fontWeight: 600 }}>
                          {customerQuote(v)}
                        </span>
                      </td>
                      <td className="is-right">
                        <input
                          type="number"
                          min="0"
                          className="pn-input"
                          style={{ width: 80, textAlign: 'right' }}
                          value={variantStocks[v.id] ?? ''}
                          onChange={(e) => onVariantStockChange(v.id, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="pv-variant-cards-mobile">
            {(product.variants ?? []).map((v) => (
              <div key={v.id} className="pv-variant-card">
                <p style={{ margin: '0 0 12px', fontWeight: 600 }}>{getVariantLabel(v)}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div>
                    <label className="pn-label">Liste</label>
                    <input
                      type="number"
                      className="pn-input"
                      value={variantPrices[v.id]?.price ?? ''}
                      onChange={(e) => updateVariantField(v.id, 'price', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="pn-label">Raf</label>
                    <input
                      type="number"
                      className="pn-input"
                      value={variantPrices[v.id]?.discount_price ?? ''}
                      onChange={(e) => updateVariantField(v.id, 'discount_price', e.target.value)}
                    />
                  </div>
                </div>
                <p style={{ margin: '12px 0 0', fontSize: 13 }}>
                  Müşteri görür:{' '}
                  <span className="pn-mono" style={{ color: 'var(--ad-success)', fontWeight: 600 }}>
                    {customerQuote(v)}
                  </span>
                </p>
                <div style={{ marginTop: 12 }}>
                  <label className="pn-label">Stok</label>
                  <input
                    type="number"
                    min="0"
                    className="pn-input"
                    value={variantStocks[v.id] ?? ''}
                    onChange={(e) => onVariantStockChange(v.id, e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="pn-card">
          <p className="pn-eyebrow" style={{ marginBottom: 16 }}>
            Stok
          </p>
          <label className="pn-label">Adet</label>
          <input
            type="number"
            min="0"
            className="pn-input"
            value={stockQuantity}
            onChange={(e) => onStockQuantityChange(e.target.value)}
          />
        </div>
      )}
    </>
  )
}