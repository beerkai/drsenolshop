// ═══════════════════════════════════════════════════════════════
// CSV kaçış + formül enjeksiyonu önlemi (Excel/Sheets)
// ═══════════════════════════════════════════════════════════════

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/

/** Hücre değerini UTF-8 CSV için güvenli biçimlendirir. */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let s = String(value)
  if (FORMULA_PREFIX_RE.test(s)) s = `'${s}`
  if (s.includes('"') || s.includes(',') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function csvRow(cells: unknown[]): string {
  return cells.map(csvCell).join(',')
}