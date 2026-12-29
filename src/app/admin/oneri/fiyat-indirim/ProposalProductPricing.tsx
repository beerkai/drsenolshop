'use client'

import Link from 'next/link'
import {
  MOCK_ACTIVE_CAMPAIGN,
  MOCK_DISCOUNT_PRESETS,
  MOCK_PRODUCT,
  MOCK_VARIANTS,
} from './mock-data'

function formatTl(n: number) {
  return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n) + ' TL'
}

export function ProposalProductPricing() {
  return (
    <div className="pn-page">
      <Link href="/admin/urunler" className="pn-back-link" prefetch={false}>
        ← Ürünler
      </Link>
      <header className="pn-page-head">
        <p className="pn-eyebrow">{MOCK_PRODUCT.category}</p>
        <h1 className="pn-display pn-page-title">{MOCK_PRODUCT.name}</h1>
        <p className="pn-page-lead pn-mono" style={{ fontSize: 12 }}>
          /urun/{MOCK_PRODUCT.slug}
        </p>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        <FiyatCard />
        <VariantsSection />
      </div>

      <button
        type="button"
        className="pn-btn pn-btn-primary"
        style={{ width: '100%', marginTop: 20, minHeight: 46 }}
      >
        Değişiklikleri Kaydet
      </button>
    </div>
  )
}

function FiyatCard() {
  return (
    <div className="pn-card" style={{ gridColumn: '1 / -1' }}>
      <p className="pn-eyebrow" style={{ marginBottom: 12 }}>
        Fiyat & KDV
      </p>

      <div
        style={{
          padding: '12px 14px',
          borderRadius: 'var(--ad-radius-md)',
          border: '1px solid var(--ad-line)',
          background: 'var(--ad-surface-2)',
          fontSize: 13,
          lineHeight: 1.45,
        }}
      >
        <strong style={{ color: 'var(--ad-fg)' }}>Varyantlı ürün.</strong> Müşteri fiyatı aşağıdaki varyant
        satırlarından gelir. <span className="pn-mono">Temel fiyat</span> alanı bu üründe gizlenir (tek
        varyantsız ürünlerde kullanılır).
      </div>

      <div style={{ marginTop: 20 }}>
        <label className="pn-label">Ürün indirimi</label>
        <p
          className="pn-mono"
          style={{
            fontSize: 10,
            color: 'var(--ad-fg-faint)',
            marginBottom: 8,
            letterSpacing: '0.04em',
            lineHeight: 1.45,
          }}
        >
          Raf fiyatı (discount_price). Aktif kampanya varken müşteri min(raf, liste × kampanya%) görür.
        </p>
        <div className="proposal-discount-chips">
          {MOCK_DISCOUNT_PRESETS.map((p) => (
            <span
              key={p.id}
              className={['proposal-chip', p.id === 'p30' ? 'is-active' : ''].filter(Boolean).join(' ')}
            >
              {p.label}
            </span>
          ))}
        </div>
        <div className="proposal-campaign-callout">
          <span className="pn-badge" style={{ marginRight: 8, background: 'var(--ad-success-faint)', color: 'var(--ad-success)' }}>
            Kampanyadan
          </span>
          {MOCK_ACTIVE_CAMPAIGN.label} · %{MOCK_ACTIVE_CAMPAIGN.percent} aktif (bitiş {MOCK_ACTIVE_CAMPAIGN.endsAt}).
          {' '}
          <Link href="/admin/oneri/fiyat-indirim/indirimler" prefetch={false}>
            İndirimler →
          </Link>
          {' '}
          · Ürün özel ayarı kampanyadan düşükse o kalır.
        </div>
      </div>

      <div style={{ marginTop: 20, maxWidth: 200 }}>
        <label className="pn-label">KDV oranı (%)</label>
        <input type="number" className="pn-input" defaultValue={1} readOnly />
        <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginTop: 4 }}>
          Gıda: 1 · Kozmetik: 20 · Fiyatlar KDV dahil.
        </p>
      </div>
    </div>
  )
}

function VariantsSection() {
  return (
    <div className="pn-card" style={{ gridColumn: '1 / -1' }}>
      <p className="pn-eyebrow" style={{ marginBottom: 16 }}>
        Varyantlar
      </p>

      <p className="pn-mono" style={{ fontSize: 10, color: 'var(--ad-fg-faint)', marginBottom: 12 }}>
        Mobil: kart görünümü (taşma yok). Masaüstü: tablo.
      </p>

      <div className="pn-table-wrap proposal-variant-table-wrap" style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <table className="pn-table" style={{ minWidth: 640, width: '100%' }}>
          <thead>
            <tr>
              <th>Etiket</th>
              <th className="is-right">Liste</th>
              <th className="is-right">Raf fiyatı</th>
              <th className="is-right">Müşteri görür</th>
              <th className="is-right">Stok</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_VARIANTS.map((v) => (
              <tr key={v.id}>
                <td>{v.label}</td>
                <td className="is-right">
                  <input className="pn-input" style={{ width: 96, textAlign: 'right' }} defaultValue={v.list} readOnly />
                </td>
                <td className="is-right">
                  <input className="pn-input" style={{ width: 96, textAlign: 'right' }} defaultValue={v.shelf} readOnly />
                </td>
                <td className="is-right">
                  <span className="pn-mono" style={{ color: 'var(--ad-success)', fontWeight: 600 }}>
                    {formatTl(v.customer)}
                  </span>
                </td>
                <td className="is-right">
                  <input type="number" className="pn-input" style={{ width: 80, textAlign: 'right' }} defaultValue={v.stock} readOnly />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="proposal-variant-cards" style={{ marginTop: 4 }}>
        {MOCK_VARIANTS.map((v) => (
          <div key={v.id} className="proposal-variant-card">
            <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{v.label}</p>
            <div className="proposal-price-grid">
              <div className="proposal-price-cell">
                <label>Liste</label>
                <span className="is-muted">{formatTl(v.list)}</span>
              </div>
              <div className="proposal-price-cell">
                <label>Raf</label>
                <span>{formatTl(v.shelf)}</span>
              </div>
              <div className="proposal-price-cell">
                <label>Müşteri</label>
                <span className="is-accent">{formatTl(v.customer)}</span>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="pn-label" style={{ margin: 0 }}>
                Stok
              </span>
              <input type="number" className="pn-input" style={{ width: 96, textAlign: 'right' }} defaultValue={v.stock} readOnly />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
