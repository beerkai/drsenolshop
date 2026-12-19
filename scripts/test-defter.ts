import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import write from 'write-excel-file/node'
import { blank, cents, guideCommissionRate, parseLine, validDay } from '../src/lib/ledger-input'
import { fetchEntries, workbook } from '../src/lib/ledger-excel'
import type { LedgerEntry } from '../src/lib/ledger'

async function test() {
  assert.equal(cents('1.250,50'), 125050)
  assert.equal(cents('1.250'), 125000)
  assert.equal(cents('50.25'), 5025)
  assert.equal(cents('0,01'), 1)
  for (const invalid of ['', '-5', '1,002', '0.0001', '1e3', '100000000']) assert.equal(cents(invalid), null)
  assert(validDay('2026-01-01'))
  assert(!validDay('2026-02-29'))
  assert(validDay('2028-02-29'))
  assert.equal(guideCommissionRate(null), 0.5)
  assert.equal(guideCommissionRate({ guide_commission_rate: '0' }), 0)
  const line = { ...blank(), id: randomUUID(), plate: 'şenol-İzmir', amount: '1.250,50', guide: true, commission: '250', paid: false }
  const item = parseLine(line)
  assert.equal(item.plate, 'SENOL-IZMIR')
  assert.equal(item.entry_time, null)
  assert.equal(item.guide_commission, 250)
  for (const patch of [{ time: '24:00' }, { amount: '1' }, { commission: '-1' }, { id: '' }, { plate: '!!!' }])
    assert.throws(() => parseLine({ ...line, ...patch }))
  const row = { ...item, entry_date: '2026-01-01', notes: '=2+2', employee_name: 'İpek', created_at: '2026-01-01T10:00:00Z' } as LedgerEntry
  const sheets = workbook([row, { ...row, id: randomUUID(), customer_paid: true, guide_paid: true }])
  assert.equal(sheets.length, 5)
  const summary = sheets[0]
  assert('data' in summary)
  assert.deepEqual(summary.data[1].slice(2).map(cell => (cell as { value: number }).value),
    [2501, 500, 2001, 1250.5, 1250.5, 250, 250, 1250.5, 0, 1000.5])
  const buffer = await write(sheets).toBuffer()
  assert.equal(buffer.subarray(0,2).toString(), 'PK')
  const original = global.fetch
  try {
    const all = Array.from({ length: 5017 }, (_, i) => ({ ...row, id: String(i) }))
    global.fetch = async url => {
      const params = new URL(String(url), 'https://test.invalid').searchParams
      const start = Number(params.get('offset'))
      return Response.json({ count: all.length, rows: all.slice(start, start + 337) })
    }
    assert.equal((await fetchEntries('', () => {})).length, all.length)
    global.fetch = async () => Response.json({ count: 2, rows: [row, row] })
    await assert.rejects(fetchEntries('', () => {}))
    global.fetch = async () => Response.json({ count: 2, rows: [] })
    await assert.rejects(fetchEntries('', () => {}))
  } finally {
    global.fetch = original
  }
  for (const file of ['telegram', 'telegram-commands', 'telegram-state']) {
    assert.doesNotMatch(readFileSync('src/lib/' + file + '.ts', 'utf8'), /ledger_entries|telegram-sale|\.\/ledger|\/rsatis|\/defter/)
  }
  console.log('Defter · doğrulama, hesaplama, Excel, sayfalama ve Telegram kontrolleri geçti.')
}

test().catch(e => { console.error(e); process.exitCode = 1 })
