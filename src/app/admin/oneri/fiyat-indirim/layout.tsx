import { Suspense } from 'react'
import { MockProposalShell } from './MockProposalShell'
import { ProposalThemeBoot } from './ProposalThemeBoot'

export const metadata = {
  title: 'Öneri · Fiyat & İndirim',
  robots: { index: false, follow: false },
}

export default function ProposalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <ProposalThemeBoot />
      </Suspense>
      <MockProposalShell>{children}</MockProposalShell>
    </>
  )
}