/** npx tsx scripts/test-storefront-nav.ts */
import { buildStorefrontNav } from '../src/lib/site-navigation'
import type { Category } from '../src/types'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const mock: Category[] = [
  { id: '1', name: 'Bal', slug: 'bal', parent_id: null, is_active: true } as Category,
  { id: '2', name: 'Kestane', slug: 'kestane-bali', parent_id: '1', is_active: true } as Category,
  { id: '3', name: 'Arı Sütü & Polen', slug: 'ari-sutu-polen', parent_id: null, is_active: true } as Category,
  { id: '4', name: 'Propolis', slug: 'propolis', parent_id: null, is_active: true } as Category,
  { id: '5', name: 'Signature', slug: 'signature', parent_id: null, is_active: true } as Category,
]

const nav = buildStorefrontNav(mock, 'tr')
const ballar = nav.find((i) => i.id === 'ballar')!
assert(ballar.href === '/kategori/bal', 'Ballar href bal')
assert((ballar.children?.length ?? 0) >= 2, 'Ballar dropdown with Tüm ballar + sub')
assert(ballar.children?.[0]?.href === '/kategori/bal', 'Tüm ballar href')

const ari = nav.find((i) => i.id === 'ari-urunleri')!
assert((ari.children?.length ?? 0) === 2, 'Arı ürünleri iki alt kategori')
assert(
  (ari.children ?? []).every((c) => c.href.startsWith('/kategori/')),
  'arı alt linkleri kategori',
)

const emptyNav = buildStorefrontNav([], 'tr')
const ballPlain = emptyNav.find((i) => i.id === 'ballar')!
assert(!ballPlain.children, 'DB boşken Ballar düz link')
assert(ballPlain.href === '/koleksiyon', 'DB boşken bal yok → koleksiyon')

console.log('OK: storefront nav assertions passed')