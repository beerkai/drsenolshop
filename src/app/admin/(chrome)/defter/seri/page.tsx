import { requireAdmin } from '@/lib/admin-auth'
import { listEmployees } from '@/lib/ledger'
import { todayKeyTR } from '@/lib/datetime'
import { FIRST_DAY, validDay } from '@/lib/ledger-input'
import QuickLedger from './QuickLedger'

export default async function Page({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const ctx = await requireAdmin()
  const { date } = await searchParams
  const today = todayKeyTR()
  const start = validDay(date) && date >= FIRST_DAY && date <= today ? date : today
  const employees = await listEmployees()
  return <QuickLedger owner={ctx.admin.id} start={start} today={today} employees={employees} />
}
