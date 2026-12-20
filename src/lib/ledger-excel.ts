import type { LedgerEntry } from './ledger'
import { formatPlateForDisplay } from './ledger-input'
import type { Row } from 'write-excel-file/browser'

export async function fetchEntries(range: string, progress: (message: string) => void) {
  const rows: LedgerEntry[] = []
  let total: number | undefined
  do {
    const res = await fetch('/api/admin/defter/excel?offset=' + rows.length + range, { cache: 'no-store' })
    const page = await res.json()
    if (!res.ok) throw Error(page.message || 'Defter okunamadı.')
    if (total === undefined) total = page.count
    if (!total) throw Error('Bu aralıkta kayıt yok.')
    if (total !== page.count || !page.rows?.length) throw Error('Defter değişti veya eksik okundu. Yeniden deneyin.')
    rows.push(...page.rows)
    progress(rows.length + ' / ' + total + ' satış')
  } while (rows.length < total)
  if (rows.length !== total || new Set(rows.map(row => row.id)).size !== total)
    throw Error('Kayıt sayısı doğrulanamadı. Yeniden deneyin.')
  return rows
}

function sheet(name: string, labels: string[], widths: number[], rows: Row[]) {
  const header = labels.map(value => ({ value, fontWeight: 'bold' as const, backgroundColor: '#1C392D', textColor: '#FFFFFF' }))
  return { sheet: name, stickyRowsCount: 1, autoFilter: { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: labels.length } }, columns: widths.map(width => ({ width })), data: [header, ...rows] }
}

const money = (value: number) => ({ value: value / 100, format: '#,##0.00' })
const excelDay = (day: string) => ({ value: new Date(day + 'T00:00:00Z'), format: 'dd.mm.yyyy' })
const yes = (flag: boolean) => flag ? 'Evet' : 'Hayır'

export function workbook(rows: LedgerEntry[]) {
  const days = new Map<string, number[]>()
  const employees = new Map<string, number[]>()
  const plates = new Map<string, number[]>()
  const totals = new Map<string, number[]>()
  const details: Row[] = []
  for (const e of rows) {
    const sale = Math.round(Number(e.sale_amount) * 100)
    const fee = e.has_guide ? Math.round(Number(e.guide_commission) * 100) : 0
    const received = e.customer_paid ? sale : 0
    const paid = e.guide_paid ? fee : 0
    const measures = [1, sale, fee, sale - fee, received, sale - received, paid, fee - paid,
      e.payment_method === 'cash' ? received : 0, e.payment_method === 'card' ? received : 0, received - paid]
    function add(group: Map<string, number[]>, key: string) {
      const prev = group.get(key)
      group.set(key, measures.map((n,i) => n + (prev?.[i] ?? 0)))
    }
    add(totals, 'Genel toplam')
    add(days, e.entry_date)
    add(employees, e.employee_name || 'Seçilmedi')
    const plateLabel = formatPlateForDisplay(e.plate)
    add(plates, plateLabel)
    details.push([excelDay(e.entry_date), e.entry_time?.slice(0,8) ?? '', plateLabel, e.employee_name,
      e.payment_method === 'card' ? 'Kart' : 'Nakit', money(sale), yes(e.has_guide), money(fee), money(sale-fee),
      yes(e.customer_paid), e.has_guide ? yes(e.guide_paid) : '', money(sale-received), money(fee-paid), e.notes,
      e.created_by_email, e.id, e.created_at, e.updated_at, e.employee_id])
  }
  function summary(title: string, label: string, groups: Map<string, number[]>) {
    return sheet(title, [label, 'Kayıt', 'Ciro', 'Komisyon', 'Komisyon sonrası', 'Tahsil edilen', 'Alacak', 'Rehbere ödenen',
      'Rehber borcu', 'Nakit tahsilat', 'Kart tahsilat', 'Tahsilat − ödenen pay'],
      [26, 10, 18, 18, 23, 18, 18, 22, 20, 18, 18, 28],
      Array.from(groups, ([key, values]) => [groups === days ? excelDay(key) : key, values[0], ...values.slice(1).map(money)]))
  }
  return [
    summary('Özet', 'Dönem', totals),
    sheet('Satışlar', ['Tarih','Saat','Plaka / Etiket','Çalışan','Ödeme','Satış','Rehber','Komisyon','Komisyon sonrası',
      'Müşteri ödedi','Rehbere ödendi','Alacak','Rehber borcu','Not','Kaydı ekleyen','Kayıt kimliği','Oluşturma (ISO)','Güncelleme (ISO)','Çalışan kimliği'],
      [16,12,24,24,14,18,12,18,22,18,19,18,18,44,32,40,36,36,40], details),
    summary('Günler', 'Tarih', days), summary('Çalışanlar', 'Çalışan', employees), summary('Plakalar', 'Plaka / Etiket', plates),
  ]
}
