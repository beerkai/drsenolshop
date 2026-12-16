/** npx tsx scripts/test-pr4-content.ts — PR4: apostrof, arşiv raporu, tek kaynak */
import { readFileSync } from 'fs'
import { buildOrderConfirmationHtml, buildPaymentReminderHtml } from '../src/lib/email'
import { DISTANCE_SALES_GENERAL_TERMS } from '../src/lib/distance-sales-terms'
import {
  ANALYSIS_ARCHIVE_LINK,
  ANALYSIS_ARCHIVE_NOTE,
  archiveCitation,
  archiveReportForProductSlug,
  publishedAnalysisReports,
} from '../src/lib/published-analysis-reports'
import { bindContactEmailAddresses, SITE_CONTACT_EMAIL_ORDER, SITE_EMAILS } from '../src/lib/site-contact'
import { HEADER_ANNOUNCEMENT_TR, SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '../src/lib/shipping-policy'
import { editorialHomeContent } from '../src/lib/cms/home-page'
import { enFooterContent } from '../src/lib/cms/home-content.en'
import { defaultSiteCopy } from '../src/lib/site-copy'
import { defaultProductLabels } from '../src/lib/cms/product-labels'
import { SAMPLE_BANK_INFO, SAMPLE_ORDER_BANK, SAMPLE_ORDER_ITEMS, SAMPLE_ORDER_PAYTR } from '../src/lib/email-sample-data'

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg)
    process.exit(1)
  }
}

const terms = DISTANCE_SALES_GENERAL_TERMS.join('\n')
assert(!terms.includes('&apos;'), 'madde 4 kaynağında &apos; kalmamalı')
assert(!terms.includes('<'), 'madde 4 ham HTML içermez')
const apostrophes = terms.match(/['’]/g) ?? []
assert(apostrophes.length === 9, `madde 4 içinde 9 kesme beklenir, bulunan ${apostrophes.length}`)
assert(terms.includes("Alıcı'nın yerleşim yerinin uzaklığına"), 'kelimeler korunur')
assert(terms.includes("kargo giderleri Alıcı'ya aittir"), 'son Alıcı’ya korunur')
assert(terms.includes("durum Alıcı'ya bildirilir"), 'mücbir sebep cümlesi korunur')

const confirm = buildOrderConfirmationHtml({
  order: SAMPLE_ORDER_BANK,
  items: SAMPLE_ORDER_ITEMS,
  bankInfo: SAMPLE_BANK_INFO,
  siteUrl: 'https://drsenol.shop',
})
const reminder = buildPaymentReminderHtml({
  order: SAMPLE_ORDER_PAYTR,
  bankInfo: null,
  attempt: 1,
  siteUrl: 'https://drsenol.shop',
})
assert(!confirm.html.includes('&apos;'), 'sipariş e-postasında literal &apos; yok')
assert(!reminder.html.includes('&apos;'), 'hatırlatma e-postasında literal &apos; yok')
assert(!confirm.html.includes("Alıcı'nın yerleşim"), 'e-posta sözleşme gövdesini gömmez')
assert(!confirm.text.includes('&apos;'), 'düz metin e-postada &apos; yok')

const flower = publishedAnalysisReports.find((r) => r.reportNo === '4634/21')
const chestnut = publishedAnalysisReports.find((r) => r.reportNo === '4632/21')
const pine = publishedAnalysisReports.find((r) => r.reportNo === '4635/21')
assert(flower?.product === 'Çiçek Balı' && flower.date === '10.06.2021', 'çiçek 4634/21')
assert(chestnut?.product === 'Kestane Balı' && chestnut.date === '10.06.2021', 'kestane 4632/21')
assert(pine?.product === 'Çam Balı' && pine.date === '10.06.2021', 'çam 4635/21')
assert(flower?.batchLinked === false && chestnut?.batchLinked === false && pine?.batchLinked === false, 'parti bağı yok')

for (const slug of ['cicek-bali', 'kestane-bali', 'cam-bali'] as const) {
  const report = archiveReportForProductSlug(slug)
  assert(report != null, `${slug} arşiv kaydı`)
  const cite = archiveCitation(report!, 'tr')
  assert(cite.note === ANALYSIS_ARCHIVE_NOTE, `${slug} arşiv uyarısı`)
  assert(cite.link === ANALYSIS_ARCHIVE_LINK, `${slug} bağlantı metni`)
  assert(cite.identity.includes(report!.reportNo) && cite.identity.includes(report!.date), `${slug} tür tarih no`)
  assert(!cite.identity.includes('%'), `${slug} ürün satırında ölçüm yok`)
  assert(!cite.note!.includes('%'), `${slug} uyarıda ölçüm yok`)
}
assert(archiveReportForProductSlug('matcha-blend') === null, 'eşleşmeyen ürüne arşiv raporu bağlanmaz')
assert(defaultProductLabels.analysisListLink === ANALYSIS_ARCHIVE_LINK, 'ürün etiketi Analiz arşivi')

assert(
  HEADER_ANNOUNCEMENT_TR === `${SHIPPING_FREE_THRESHOLD} TL ve üzeri siparişlerinizde ücretsiz kargo`,
  'şerit eşiği kargo sabitinden',
)
assert(HEADER_ANNOUNCEMENT_TR === '2000 TL ve üzeri siparişlerinizde ücretsiz kargo', 'şerit metni aynı')
assert(SHIPPING_FLAT_FEE === 250 && SHIPPING_FREE_THRESHOLD === 2000, 'kargo değerleri')

const fee = defaultSiteCopy.faq.sections.find((s) => s.id === 'shipping')?.items.find((i) => i.id === 'fee')
assert(
  fee?.answer === "2000 TL altındaki siparişlerde kargo 250 TL'dir. 2000 TL ve üzeri siparişlerde kargo ücretsizdir.",
  'SSS kargo cümlesi aynı değer',
)
assert(
  Boolean(fee?.answer.includes(String(SHIPPING_FLAT_FEE)) && fee.answer.includes(String(SHIPPING_FREE_THRESHOLD))),
  'SSS sabitlerden',
)

const damage = defaultSiteCopy.faq.sections.find((s) => s.id === 'returns')?.items.find((i) => i.id === 'damage')
assert(Boolean(damage?.answer.includes(SITE_EMAILS.destek)), 'hasar e-postası destek adresinden')

const trAddresses = editorialHomeContent.footer.contactEmails.map((row) => row.address)
const enAddresses = enFooterContent.contactEmails.map((row) => row.address)
assert(trAddresses.join('|') === SITE_CONTACT_EMAIL_ORDER.join('|'), 'TR footer adresleri')
assert(enAddresses.join('|') === SITE_CONTACT_EMAIL_ORDER.join('|'), 'EN footer adresleri')
const bulletin = editorialHomeContent.footer.columns[3]?.body ?? ''
assert(bulletin.includes(SITE_EMAILS.hello), 'bülten metni genel adresten')

const rebound = bindContactEmailAddresses([
  { label: 'Genel', address: 'eski@ornek.com' },
  { label: 'Destek', address: 'eski2@ornek.com' },
  { label: 'Sipariş', address: 'eski3@ornek.com' },
])
assert(rebound.map((row) => row.address).join('|') === SITE_CONTACT_EMAIL_ORDER.join('|'), 'CMS adresi kanonik kaynağa bağlanır')
assert(rebound[0].label === 'Genel', 'etiket korunur')

const page = readFileSync('src/app/[locale]/mesafeli-satis-sozlesmesi/page.tsx', 'utf8')
const termsSource = readFileSync('src/lib/distance-sales-terms.ts', 'utf8')
assert(page.includes('DISTANCE_SALES_GENERAL_TERMS'), 'sayfa aynı kaynağı basar')
assert(!termsSource.includes('&apos;'), 'sözleşme maddesi kaynağında kaçış yok')

console.log('pr4 content ok')
