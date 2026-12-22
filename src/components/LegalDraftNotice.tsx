// ═══════════════════════════════════════════════════════════════
// Hukuki inceleme bekleyen metin işareti — onaydan sonra kaldırılır
// ═══════════════════════════════════════════════════════════════

import type { ReactNode } from 'react'

export default function LegalDraftNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      data-legal-draft="pending-review"
      style={{
        margin: '0 0 24px',
        padding: '12px 16px',
        border: '1px dashed var(--color-honey-amber-text)',
        borderRadius: '0.5rem',
        background: 'var(--color-surface-container-low)',
        color: 'var(--color-on-surface)',
        fontFamily: 'var(--font-body-sm)',
        fontSize: '14px',
        lineHeight: 1.45,
      }}
    >
      <strong>Taslak · hukuki inceleme bekliyor.</strong> {children}
    </div>
  )
}
