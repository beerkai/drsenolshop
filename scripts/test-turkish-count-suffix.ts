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
  [1, "'i"],
  [2, "'si"],
  [3, "'ü"],
  [4, "'ü"],
  [5, "'i"],
  [6, "'sı"],
  [7, "'si"],
  [8, "'i"],
  [9, "'u"],
  [10, "'u"],
  [12, "'si"],
  [20, "'si"],
  [22, "'si"],
  [23, "'ü"],
  [24, "'ü"],
  [30, "'u"],
  [40, "'ı"],
  [50, "'si"],
  [60, "'ı"],
  [70, "'i"],
  [80, "'i"],
  [90, "'ı"],
  [100, "'ü"],
  [101, "'i"],
  [110, "'u"],
  [1000, "'i"],
]

for (const [n, suffix] of cases) {
  const got = turkishAccusativeSuffixAfterNumber(n)
  assert(got === suffix, `suffix ${n}: got ${got}, expected ${suffix}`)
}

assert(
  formatStockFilterVisibilityLine(24, 23) === "24 üründen 23'ü gösteriliyor",
  'sample visibility line',
)

console.log('OK: turkish count suffix assertions passed')