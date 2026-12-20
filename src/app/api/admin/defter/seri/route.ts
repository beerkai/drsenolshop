import { getCurrentAdmin } from '@/lib/admin-auth'
import { todayKeyTR } from '@/lib/datetime'
import { FIRST_DAY, MAX_BATCH, UNKNOWN_PLATE, parseLine, validDay, type Line } from '@/lib/ledger-input'
import { getSupabaseAdmin } from '@/lib/supabase'

const fail = (message: string, status = 400) => Response.json({ message }, { status })

export async function POST(request: Request) {
  const ctx = await getCurrentAdmin()
  if (!ctx) return fail('Oturum süresi doldu. Tekrar giriş yapın.', 401)
  const body = await request.json().catch(() => null)
  if (!body || !validDay(body.date) || body.date < FIRST_DAY || body.date > todayKeyTR()) return fail('Tarih geçersiz.')
  const lines: Line[] = body.lines
  if (!Array.isArray(lines) || !lines.length || lines.length > MAX_BATCH) return fail('1–100 satır gönderin.')
  const rows = []
  for (const line of lines) {
    try {
      rows.push({ ...parseLine(line), entry_date: body.date, created_by_email: ctx.admin.email })
    } catch (err) {
      return fail((rows.length + 1) + '. satır · ' + (err as Error).message)
    }
  }
  if (new Set(rows.map(r => r.id)).size !== rows.length) return fail('Tekrarlanan satır kimliği.')
  const db = getSupabaseAdmin()
  const employees = await db.from('employees').select('id,name').eq('is_active', true)
  if (employees.error) return fail('Çalışanlar okunamadı.', 503)
  const names = new Map(employees.data.map(e => [e.id, e.name]))
  if (rows.some(r => r.employee_id && !names.has(r.employee_id))) return fail('Çalışan seçimini gözden geçirin.')

  // Tek INSERT bir işlemde tamamlanır. Yanıt kaybolduğunda aynı kimliklerle
  // gönderilen taslağı yalnızca kayıtların tamamı ve içeriği eşitse onayla.
  const existing = await db.from('ledger_entries').select('*').in('id', rows.map(r => r.id))
  if (existing.error) return fail('Kayıtlar kontrol edilemedi.', 503)
  if (existing.data.length) {
    const equal = rows.every(row => {
      const old = existing.data.find(item => item.id === row.id)
      return old && Object.entries(row).every(([k, v]) => {
        const prev = old[k]
        if (typeof v === 'number' || typeof prev === 'number') return Number(prev) === Number(v)
        return prev === v
      })
    })
    return equal ? Response.json({ ok: true, count: rows.length }) :
      fail('Bu taslağın bazı satırları sunucuda farklı. Günlük defteri kontrol edin.', 409)
  }
  if (body.confirmDuplicates !== true) {
    const seen = new Set<string>()
    let offset = 0
    while (true) {
      const { data, error } = await db.from('ledger_entries').select('plate,sale_amount')
        .eq('entry_date', body.date).order('id').range(offset, offset + 499)
      if (error) return fail('Mükerrer kayıt kontrolü yapılamadı.', 503)
      if (!data.length) break
      for (const item of data) seen.add(item.plate + ':' + Number(item.sale_amount))
      offset += data.length
    }
    const duplicates: number[] = []
    rows.forEach((r, i) => {
      if (r.plate === UNKNOWN_PLATE) return
      const key = r.plate + ':' + r.sale_amount
      if (seen.has(key)) duplicates.push(i + 1)
      seen.add(key)
    })
    if (duplicates.length) return Response.json({ duplicates }, { status: 409 })
  }
  const now = Date.now()
  const { error } = await db.from('ledger_entries').insert(rows.map((row, index) => ({
    ...row, employee_name: names.get(row.employee_id) ?? null,
    created_at: new Date(now + index).toISOString(),
  })))
  if (error) {
    console.error('[defter/seri insert]', error.message, error.code)
    return fail('Kayıt doğrulanamadı. Taslağı değiştirmeden tekrar deneyin.', 503)
  }
  return Response.json({ ok: true, count: rows.length }, { status: 201 })
}
