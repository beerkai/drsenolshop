// ═══════════════════════════════════════════════════════════════
// Sipariş raporlama kuralları — test / iptal / iade
// ═══════════════════════════════════════════════════════════════

export type OrderReportingRow = {
  status: string
  total_amount?: number | string | null
  is_test?: boolean | null
}

export function isTestOrder(row: { is_test?: boolean | null }): boolean {
  return row.is_test === true
}

export function isCancelledStatus(status: string): boolean {
  return status === 'cancelled'
}

export function isRefundedStatus(status: string): boolean {
  return status === 'refunded'
}

export function isCancelledOrRefunded(status: string): boolean {
  return isCancelledStatus(status) || isRefundedStatus(status)
}

/** Ciro ve geçerli sipariş sayısına dahil */
export function isValidReportingOrder(row: OrderReportingRow): boolean {
  return !isTestOrder(row) && !isCancelledOrRefunded(row.status)
}

export function orderReportingAmount(row: OrderReportingRow): number {
  return Number(row.total_amount ?? 0)
}

export type TestOrderListFilter = 'all' | 'real' | 'test'

export function parseTestOrderListFilter(raw: string | undefined): TestOrderListFilter {
  const v = raw?.trim().toLowerCase()
  if (v === 'test' || v === 'real') return v
  return 'all'
}