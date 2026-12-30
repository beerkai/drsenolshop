import { requireAdmin } from '@/lib/admin-auth'
import {
  getLedgerSummary,
  getLedgerSummaryForFilters,
  isCrossDateLedgerSearch,
  listLedgerEntries,
  listEmployees,
  type ListLedgerOptions,
} from '@/lib/ledger'
import { todayKeyTR } from '@/lib/datetime'
import { DefterClient } from './DefterClient'

type SP = Promise<{ page?: string; date?: string; q?: string; filter?: 'all' | 'unpaid-customer' | 'unpaid-guide' | 'cash' | 'card' }>

export default async function DefterPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin()
  const sp = await searchParams
  const page = Math.max(1, Math.min(100000, Math.floor(Number(sp.page)) || 1))
  const date = sp.date ?? todayKeyTR()
  const filter = sp.filter ?? 'all'
  const search = sp.q?.trim() || undefined
  const crossDateSearch = isCrossDateLedgerSearch(filter, search)

  const listBase: ListLedgerOptions = {
    search,
    paymentMethod: filter === 'cash' || filter === 'card' ? filter : undefined,
    unpaidCustomerOnly: filter === 'unpaid-customer' || undefined,
    unpaidGuideOnly: filter === 'unpaid-guide' || undefined,
  }

  if (crossDateSearch) {
    listBase.dateTo = todayKeyTR()
  } else {
    listBase.date = date
  }

  const summaryOpts: ListLedgerOptions = crossDateSearch ? listBase : { ...listBase, date }
  const useFilteredSummary = crossDateSearch || filter !== 'all'

  const [summary, listing, employees] = await Promise.all([
    useFilteredSummary ? getLedgerSummaryForFilters(summaryOpts) : getLedgerSummary(date),
    listLedgerEntries({ ...listBase, offset: (page - 1) * 200 }),
    listEmployees({ activeOnly: true }),
  ])

  return (
    <DefterClient
      page={page}
      date={date}
      filter={filter}
      search={search ?? ''}
      crossDateSearch={crossDateSearch}
      summary={summary}
      entries={listing.entries}
      total={listing.total}
      employees={employees}
    />
  )
}
