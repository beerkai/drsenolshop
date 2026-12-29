'use client'

export function FormFields() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <label className="pn-label">Ad</label>
        <input className="pn-input" defaultValue="Yılbaşı indirimi" readOnly />
      </div>
      <div>
        <label className="pn-label">Kapsam</label>
        <select className="pn-input" defaultValue="all" disabled>
          <option value="all">Tüm ürünler</option>
          <option value="category">Kategori</option>
          <option value="products">Seçili ürünler</option>
        </select>
      </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="pn-label">Tür</label>
          <select className="pn-input" defaultValue="percent" disabled>
            <option value="percent">Yüzde</option>
          </select>
        </div>
        <div>
          <label className="pn-label">Değer (%)</label>
          <input className="pn-input" defaultValue={30} readOnly />
        </div>
      </div>
      <p style={{ fontSize: 13, margin: 0, padding: 12, background: 'var(--ad-surface-2)', borderRadius: 8 }}>
        Önizleme: 1.800 TL → <strong style={{ color: 'var(--ad-success)' }}>1.260 TL</strong> (48 ürün)
      </p>
    </div>
  )
}

export function ProposalDiscountFormMobileSheet() {
  return (
    <div className="pn-page proposal-mobile-only" style={{ minHeight: '80vh' }}>
      <div className="proposal-sheet-backdrop" />
      <div className="proposal-sheet">
        <p className="pn-eyebrow">Yeni indirim</p>
        <h2 className="pn-display" style={{ fontSize: 22, margin: '0 0 16px' }}>Kampanya oluştur</h2>
        <FormFields />
        <button type="button" className="pn-btn pn-btn-primary" style={{ width: '100%', marginTop: 16 }}>
          Kaydet (mock)
        </button>
      </div>
    </div>
  )
}

export function ProposalDiscountFormDesktopModal() {
  return (
    <div className="pn-page proposal-desktop-only">
      <header className="pn-page-head" style={{ opacity: 0.45 }}>
        <p className="pn-eyebrow">Katalog</p>
        <h1 className="pn-display pn-page-title">İndirimler</h1>
      </header>
      <div className="proposal-modal-backdrop">
        <div className="proposal-modal">
          <p className="pn-eyebrow">Yeni indirim</p>
          <h2 className="pn-display" style={{ fontSize: 24, margin: '0 0 20px' }}>Kampanya oluştur</h2>
          <FormFields />
          <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="button" className="pn-btn pn-btn-ghost">Vazgeç</button>
            <button type="button" className="pn-btn pn-btn-primary">Kaydet (mock)</button>
          </div>
        </div>
      </div>
    </div>
  )
}
