import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import write from 'write-excel-file/node'
import { blank, cents, formatLedgerSummaryNetCommission, formatPlateForDisplay, guideCommissionRate, isUnknownPlate, isValidPlate, ledgerNetCommissionSubline, normalizePlate, normalizeSaleAmountFieldInput, parseLine, parseSaleAmount, UNKNOWN_PLATE, UNKNOWN_PLATE_DISPLAY, validDay } from '../src/lib/ledger-input'
import { isCrossDateLedgerSearch, resolveSaleAmountTl } from '../src/lib/ledger'
import { fetchEntries, workbook } from '../src/lib/ledger-excel'
import { isSeriGuidePath, matchSeriShortcut, shortcutHint } from '../src/lib/ledger-keys'
import type { LedgerEntry } from '../src/lib/ledger'

function key(partial: { key: string; code?: string; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean }) {
  return { code: '', metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...partial }
}

async function test() {
  assert.equal(cents('1.250,50'), 125050)
  assert.equal(cents('1.250'), 125000)
  assert.equal(cents('50.25'), 5025)
  assert.equal(cents('0,01'), 1)
  for (const invalid of ['', '-5', '1,002', '0.0001', '1e3', '100000000']) assert.equal(cents(invalid), null)
  assert.equal(normalizeSaleAmountFieldInput('1500,1500'), '1500/1500')
  assert.equal(normalizeSaleAmountFieldInput('1250,50'), '1250/50')
  const fromComma = parseSaleAmount(normalizeSaleAmountFieldInput('1500,1500'))
  assert(fromComma.ok)
  if (fromComma.ok) assert.equal(fromComma.display, '3000')

  const mul = parseSaleAmount('7675*2')
  assert(mul.ok)
  if (mul.ok) {
    assert.equal(mul.cents, 1535000)
    assert.equal(mul.display, '15350')
  }
  const displays: Array<[string, string]> = [
    ['7675x2', '15350'],
    ['7675X2', '15350'],
    ['7675×2', '15350'],
    ['1500/1500', '3000'],
    ['1500+1500', '3000'],
    ['1500/1500+500', '3500'],
  ]
  for (const [expr, expected] of displays) {
    const r = parseSaleAmount(expr)
    assert(r.ok, expr)
    if (r.ok) assert.equal(r.display, expected, expr)
  }
  const tr = parseSaleAmount('1.250,50')
  assert(tr.ok)
  if (tr.ok) {
    assert.equal(tr.cents, 125050)
    assert.equal(tr.display, '1250,50')
  }
  const dot = parseSaleAmount('1250.50')
  assert(dot.ok)
  if (dot.ok) assert.equal(dot.cents, 125050)
  const zero = parseSaleAmount('0')
  assert(zero.ok)
  if (zero.ok) {
    assert.equal(zero.cents, 0)
    assert.equal(zero.display, '0')
  }
  assert(parseSaleAmount('0,00').ok)
  assert.equal(parseLine({ ...blank(), id: randomUUID(), plate: '34ABC123', amount: '0', guide: false, paid: true }).sale_amount, 0)
  for (const bad of ['', '-1', '1+', '*2', 'abc', '-5']) {
    assert.equal(parseSaleAmount(bad).ok, false)
  }
  assert.equal(resolveSaleAmountTl('7675*2'), 15350)
  assert.equal(resolveSaleAmountTl(99.5), 99.5)
  for (const variant of ['bilinmeyen', 'Bilinmeyen', 'BILINMEYEN', ' bİlİnMeYeN ', 'BİLİNMEYEN']) {
    assert.equal(normalizePlate(variant), UNKNOWN_PLATE)
    assert(isValidPlate(UNKNOWN_PLATE))
    assert(isUnknownPlate(variant))
  }
  const unknownLine = { ...blank(), id: randomUUID(), plate: 'bilinmeyen', amount: '100', guide: false, paid: true }
  assert.equal(parseLine(unknownLine).plate, UNKNOWN_PLATE)
  assert.equal(UNKNOWN_PLATE, 'BILINMEYEN')
  assert.equal(formatPlateForDisplay(UNKNOWN_PLATE), UNKNOWN_PLATE_DISPLAY)
  assert.equal(formatPlateForDisplay('BİLİNMEYEN'), UNKNOWN_PLATE_DISPLAY)
  for (const variant of ['kendisi', 'KENDISI', ' kendİsİ ', 'KENDİSİ']) {
    assert.equal(normalizePlate(variant), 'KENDISI')
    assert(isValidPlate(variant))
    assert.equal(formatPlateForDisplay(variant), 'KENDİSİ')
  }
  for (const variant of ['yerli', 'YERLI', 'YERLİ', ' yerlİ ']) {
    assert.equal(normalizePlate(variant), 'YERLI')
    assert(isValidPlate(variant))
    assert.equal(formatPlateForDisplay(variant), 'YERLİ')
  }
  const asciiPlateCheck = /^([0-9]{2}[A-Z]{1,3}[0-9]{1,4}|[A-Z][A-Z0-9]*(-[A-Z0-9]+)*)$/
  assert(asciiPlateCheck.test(UNKNOWN_PLATE))
  assert(asciiPlateCheck.test('KENDISI'))
  assert(asciiPlateCheck.test('YERLI'))
  assert(validDay('2026-01-01'))
  assert(!validDay('2026-02-29'))
  assert(validDay('2028-02-29'))
  assert.equal(guideCommissionRate(null), 0.5)
  assert.equal(guideCommissionRate({ guide_commission_rate: '0' }), 0)
  assert.equal(
    ledgerNetCommissionSubline({ has_guide: true, sale_amount: 5000, guide_commission: 2500 }),
    '2500/2500',
  )
  assert.equal(
    ledgerNetCommissionSubline({ has_guide: true, sale_amount: 3300, guide_commission: 1550 }),
    '1750/1550',
  )
  assert.equal(ledgerNetCommissionSubline({ has_guide: false, sale_amount: 5000, guide_commission: 2500 }), null)
  assert.equal(ledgerNetCommissionSubline({ has_guide: true, sale_amount: 5000, guide_commission: 0 }), null)
  assert.equal(ledgerNetCommissionSubline({ has_guide: true, sale_amount: 5000, guide_commission: null }), null)
  assert.equal(formatLedgerSummaryNetCommission(35000, 4600), '35.000/4.600')
  assert.equal(formatLedgerSummaryNetCommission(39600 - 4600, 4600), '35.000/4.600')
  const exprLine = { ...blank(), id: randomUUID(), plate: '34ABC123', amount: '7675*2', guide: false, paid: true }
  assert.equal(parseLine(exprLine).sale_amount, 15350)
  const line = { ...blank(), id: randomUUID(), plate: 'şenol-İzmir', amount: '1.250,50', guide: true, commission: '250', paid: false, guidePaid: false }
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
  const seriUi = readFileSync('src/app/admin/(chrome)/defter/seri/QuickLedger.tsx', 'utf8')
    + readFileSync('docs/defter-seri.md', 'utf8')
  assert.doesNotMatch(seriUi, /\bF([2-9]|10)\b/)
  assert.equal(matchSeriShortcut(key({ key: 'k', code: 'KeyK', metaKey: true })), 'guide')
  assert.equal(matchSeriShortcut(key({ key: 'K', code: 'KeyK', ctrlKey: true, shiftKey: true })), 'card')
  assert.equal(matchSeriShortcut(key({ key: 'g', code: 'KeyG', metaKey: true, shiftKey: true })), null)
  assert.equal(matchSeriShortcut(key({ key: 'y', code: 'KeyY', metaKey: true })), 'rehber')
  assert.equal(blank().guidePaid, true)
  assert.equal(shortcutHint('rehber', 'mac'), '⌘Y')
  assert.equal(shortcutHint('rehber', 'pc'), 'Ctrl+Y')
  assert.equal(matchSeriShortcut(key({ key: 'Enter', code: 'Enter', metaKey: true })), 'save')
  assert.equal(matchSeriShortcut(key({ key: 'F2', code: 'F2' })), null)
  assert.equal(shortcutHint('save', 'mac'), '⌘↵')
  assert.equal(shortcutHint('save', 'pc'), 'Ctrl+Enter')
  assert.equal(isSeriGuidePath('/admin/defter/seri'), true)
  assert.equal(isSeriGuidePath('/admin/defter'), false)
  assert.equal(isCrossDateLedgerSearch('all', '16BLE'), true)
  assert.equal(isCrossDateLedgerSearch('all', ''), false)
  assert.equal(isCrossDateLedgerSearch('cash', '16BLE'), false)
  const defterClient = readFileSync('src/app/admin/(chrome)/defter/DefterClient.tsx', 'utf8')
  assert.doesNotMatch(defterClient, /SEARCH_DEBOUNCE|setTimeout\(\s*\(\)\s*=>\s*flushSearchToUrl/)
  assert.match(defterClient, />\s*Ara\s*</)
  console.log('Defter · doğrulama, hesaplama, Excel, sayfalama ve Telegram kontrolleri geçti.')
}

test().catch(e => { console.error(e); process.exitCode = 1 })
