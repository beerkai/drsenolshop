// npx tsx scripts/test-locale-exempt-root-files.ts
import assert from 'node:assert/strict'
import { isLocaleExemptRootFile } from '../src/lib/i18n/locale-exempt-root-files'

const exempt = [
  '/sitemap.xml',
  '/robots.txt',
  '/feed.xml',
  '/meta-products.csv',
  '/blog/rss.xml',
  '/admin-sw.js',
  '/sw-reset',
  '/dev/brand-ui',
  '/dev/foo',
]

for (const path of exempt) {
  assert.equal(isLocaleExemptRootFile(path), true, `${path} muaf olmalı`)
}

assert.equal(isLocaleExemptRootFile('/koleksiyon'), false, 'mağaza sayfası muaf değil')
assert.equal(isLocaleExemptRootFile('/meta-products.csv/extra'), false, 'alt path muaf değil')

console.log('test-locale-exempt-root-files: tüm kontroller geçti')