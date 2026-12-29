import {
  ProposalDiscountFormDesktopModal,
  ProposalDiscountFormMobileSheet,
} from '../../ProposalDiscountForm'

/** Mobil: alt sayfa; masaüstü: aynı URL üzerinde modal mock. */
export default function ProposalDiscountCreatePage() {
  return (
    <>
      <ProposalDiscountFormMobileSheet />
      <ProposalDiscountFormDesktopModal />
    </>
  )
}