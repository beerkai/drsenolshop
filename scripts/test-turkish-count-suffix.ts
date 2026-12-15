/** npx tsx scripts/test-turkish-count-suffix.ts */
import {
  formatStockFilterVisibilityLine,
  turkishAccusativeSuffixAfterNumber,
} from '../src/lib/catalog-count-copy'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const cases: Array<[number, string]> = [
  [8, "'i"],
  [9, "'u"],
  [23, "'ü"],
  [24, "'ü"],
  [6, "'sı"],
  [10, "'u"],
]

for (const [n, suffix] of cases) {
  assert(turkishAccusativeSuffixAfterNumber(n) === suffix, `suffix ${n} expected ${suffix}`)
  assert(
    formatStockFilterVisibilityLine(24, n) === `24 üründen ${n}${suffix} gösteriliyor`,
    `line for visible=${n}`,
  )
}

console.log('OK: turkish count suffix assertions passed')