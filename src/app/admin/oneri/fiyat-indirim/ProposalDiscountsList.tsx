'use client'

import Link from 'next/link'
import { MOCK_CATALOG_DISCOUNTS } from './mock-data'

function StatusBadge({ status }: { status: 'active' | 'scheduled' | 'ended' }) {
  if (status === 'active') {
    return (
      <span className="pn-badge" style={{ background: 'var(--ad-success-faint)', color: 'var(--ad-success)' }}>
        Aktif
      </span>
    )
  }
  if (status === 'scheduled') {
    return (
      <span className="pn-badge" style={{ background: 'var(--ad-info-faint)', color: 'var(--ad-info)' }}>
        Planlı
      </span>
    )
  }
  return (
    <span className="pn-badge" style={{ background: 'var(--ad-surface-3)', color: 'var(--ad-fg-muted)' }}>
      Bitti
    </span>
  )
}

export function ProposalDiscountsList() {
  const active = MOCK_CATALOG_DISCOUNTS.filter((d) => d.status === 'active').length

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <p className="pn-eyebrow">Katalog</p>
        <h1 className="pn-display pn-page-title">İndirimler</h1>
        <p className="pn-page-lead">
          {active} aktif · Sepet kuponları{' '}
          <Link href="/admin/kuponlar" style={{ color: 'var(--ad-gold-deep)' }} prefetch={false}>
            Kuponlar
          </Link>{' '}
          sayfasında kalır.
        </p>
      </header>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <Link href="/admin/oneri/fiyat-indirim/indirimler/yeni" className="pn-btn pn-btn-primary" prefetch={false}>
          Yeni indirim
        </Link>
        <button type="button" className="pn-btn pn-btn-ghost">
          Mevcut env kampanyasını kayda al
        </button>
      </div>

      <ListBody />
    </div>
  )
}

function ListBody() {
  return (
    <div>
      <div className="pn-card proposal-desktop-only" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="pn-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
          <table className="pn-table" style={{ minWidth: 720 }}>
            <thead>
              <tr>
                <th>Ad</th>
                <th>İndirim</th>
                <th>Durum</th>
                <th>Tarih</th>
                <th className="is-right">Ürün</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {MOCK_CATALOG_DISCOUNTS.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                    <br />
                    <span className="pn-mono" style={{ fontSize: 11, color: 'var(--ad-fg-faint)' }}>
                      {d.scope}
                    </span>
                  </td>
                  <td className="pn-mono">{d.percent != null ? `%${d.percent}` : 'Raf fiyatı'}</td>
                  <td>
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="pn-mono" style={{ fontSize: 12 }}>
                    {d.starts}
                    {d.ends !== '—' ? ` – ${d.ends}` : ''}
                  </td>
                  <td className="is-right pn-mono">{d.products}</td>
                  <td className="is-right">
                    <button type="button" className="pn-btn pn-btn-ghost" style={{ padding: '6px 12px' }}>
                      Düzenle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="proposal-mobile-only" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {MOCK_CATALOG_DISCOUNTS.map((d) => (
          <div key={d.id} className="pn-card pn-card-sm">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
              <strong>{d.name}</strong>
              <StatusBadge status={d.status} />
            </div>
            <p className="pn-mono" style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--ad-fg-faint)' }}>
              {d.scope} · {d.percent != null ? `%${d.percent}` : 'Raf fiyatı'} · {d.products} ürün
            </p>
            <button type="button" className="pn-btn pn-btn-ghost" style={{ width: '100%' }}>
              Düzenle
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}