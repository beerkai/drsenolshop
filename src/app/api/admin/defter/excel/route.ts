import { getCurrentAdmin } from '@/lib/admin-auth'
import { validDay } from '@/lib/ledger-input'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(request: Request) {
  if (!await getCurrentAdmin()) return Response.json({ message: 'Tekrar giriş yapın.' }, { status: 401 })
  const params = new URL(request.url).searchParams
  const from = params.get('from')
  const to = params.get('to')
  const offset = Number(params.get('offset') ?? 0)
  if (!Number.isSafeInteger(offset) || offset < 0 ||
    ((from !== null || to !== null) && (!validDay(from) || !validDay(to) || from > to))) {
    return Response.json({ message: 'Tarih aralığını kontrol edin.' }, { status: 400 })
  }
  let query = getSupabaseAdmin().from('ledger_entries').select('*', { count: 'exact' })
  if (from && to) query = query.gte('entry_date', from).lte('entry_date', to)
  const { data, count, error } = await query.order('entry_date').order('entry_time')
    .order('created_at').order('id').range(offset, offset + 499)
  if (error || count == null) return Response.json({ message: 'Defter okunamadı.' }, { status: 503 })
  return Response.json({ rows: data, count }, { headers: { 'Cache-Control': 'private, no-store' } })
}
