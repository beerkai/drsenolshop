'use client'

import { FormFields } from './ProposalDiscountForm'
import { ProposalDiscountsList } from './ProposalDiscountsList'

/** Mobil: liste üzerinde açık bottom sheet. Masaüstü: liste + modal. */
export function ProposalDiscountCreateView() {
  return (
    <>
      <div className="proposal-desktop-only proposal-create-desktop">
        <ProposalDiscountsList />
        <div className="proposal-modal-backdrop">
            <div className="proposal-modal" role="dialog">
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

      <div className="proposal-mobile-only proposal-mobile-create">
        <div className="proposal-mobile-create-behind" aria-hidden>
          <ProposalDiscountsList />
        </div>
        <div className="proposal-sheet-backdrop" aria-hidden />
        <div className="proposal-sheet" role="dialog">
          <p className="pn-eyebrow">Yeni indirim</p>
          <h2 className="pn-display" style={{ fontSize: 22, margin: '0 0 16px' }}>Kampanya oluştur</h2>
          <FormFields />
          <button type="button" className="pn-btn pn-btn-primary" style={{ width: '100%', marginTop: 16 }}>
            Kaydet (mock)
          </button>
        </div>
      </div>
    </>
  )
}
