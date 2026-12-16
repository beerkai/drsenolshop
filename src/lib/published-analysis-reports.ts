// ═══════════════════════════════════════════════════════════════
// Sitede yayımlanan laboratuvar analiz raporları (statik dosyalar).
// PDF'ler public/analizler/ altında; worker paketine girmez, statik
// varlık olarak sunulur. Değerler yalnızca raporlardan alınmıştır.
// ═══════════════════════════════════════════════════════════════

export interface PublishedAnalysisReport {
  id: string
  /** Ürün adı / tür */
  product: string
  productEn: string
  lab: string
  reportNo: string
  /** GG.AA.YYYY */
  date: string
  accreditation: string
  pdfHref: string
  downloadName: string
  thumbSrc: string
  pages: number
  sizeLabel: string
  /**
   * Güncel parti / lot kaydı yok. true olursa arşiv uyarısı basılmaz;
   * bu üç 2021 belgesinde parti bağı yoktur.
   */
  batchLinked: boolean
  /** Rapordan alınan öne çıkan değerler — yalnız analiz bölümü ve /analizler */
  highlights: { label: string; labelEn: string; value: string }[]
}

/** Parti bağı olmayan 10.06.2021 belgelerinin kapsam cümlesi. Kelimeler sabit. */
export const ANALYSIS_ARCHIVE_NOTE =
  'Arşiv raporu · 10.06.2021 · Yalnızca incelenen numune için geçerlidir.'

export const ANALYSIS_ARCHIVE_NOTE_EN =
  'Archive report · 10.06.2021 · Valid only for the tested sample.'

/** Genel bağlantı. Nav etiketi “Analizler” ayrı kalır. */
export const ANALYSIS_ARCHIVE_LINK = 'Analiz arşivi'
export const ANALYSIS_ARCHIVE_LINK_EN = 'Analysis archive'

const PRODUCT_SLUG_TO_REPORT_ID: Record<string, string> = {
  'cicek-bali': 'cicek-bali-4634-21',
  'kestane-bali': 'kestane-bali-4632-21',
  'cam-bali': 'cam-bali-4635-21',
}

export const publishedAnalysisReports: PublishedAnalysisReport[] = [
  {
    id: 'cicek-bali-4634-21',
    product: 'Çiçek Balı',
    productEn: 'Flower Honey',
    lab: 'Nanolab Akademi Özel Gıda Kontrol Laboratuvarı',
    reportNo: '4634/21',
    date: '10.06.2021',
    accreditation: 'TÜRKAK AB-0876-T',
    pdfHref: '/analizler/cicek-bali-nanolab-4634-21-2021.pdf',
    downloadName: 'dr-senol-cicek-bali-analiz-4634-21.pdf',
    thumbSrc: '/analizler/cicek-bali-nanolab-4634-21-2021-thumb.webp',
    pages: 4,
    sizeLabel: '1,6 MB',
    batchLinked: false,
    highlights: [
      { label: 'Rutubet', labelEn: 'Moisture', value: '%11,04' },
      { label: 'Şeker', labelEn: 'Sugar', value: '%69,79' },
      { label: 'Protein', labelEn: 'Protein', value: '%0,23' },
    ],
  },
  {
    id: 'kestane-bali-4632-21',
    product: 'Kestane Balı',
    productEn: 'Chestnut Honey',
    lab: 'Nanolab Akademi Özel Gıda Kontrol Laboratuvarı',
    reportNo: '4632/21',
    date: '10.06.2021',
    accreditation: 'TÜRKAK AB-0876-T',
    pdfHref: '/analizler/kestane-bali-nanolab-4632-21-2021.pdf',
    downloadName: 'dr-senol-kestane-bali-analiz-4632-21.pdf',
    thumbSrc: '/analizler/kestane-bali-nanolab-4632-21-2021-thumb.webp',
    pages: 4,
    sizeLabel: '1,6 MB',
    batchLinked: false,
    highlights: [
      { label: 'Rutubet', labelEn: 'Moisture', value: '%12,84' },
      { label: 'Şeker', labelEn: 'Sugar', value: '%65,09' },
      { label: 'Protein', labelEn: 'Protein', value: '%0,38' },
    ],
  },
  {
    id: 'cam-bali-4635-21',
    product: 'Çam Balı',
    productEn: 'Pine Honey',
    lab: 'Nanolab Akademi Özel Gıda Kontrol Laboratuvarı',
    reportNo: '4635/21',
    date: '10.06.2021',
    accreditation: 'TÜRKAK AB-0876-T',
    pdfHref: '/analizler/cam-bali-nanolab-4635-21-2021.pdf',
    downloadName: 'dr-senol-cam-bali-analiz-4635-21.pdf',
    thumbSrc: '/analizler/cam-bali-nanolab-4635-21-2021-thumb.webp',
    pages: 4,
    sizeLabel: '1,6 MB',
    batchLinked: false,
    highlights: [
      { label: 'Rutubet', labelEn: 'Moisture', value: '%12,59' },
      { label: 'Şeker', labelEn: 'Sugar', value: '%58,76' },
      { label: 'Protein', labelEn: 'Protein', value: '%0,31' },
    ],
  },
]

export type AnalysisLocale = 'tr' | 'en'

export function archiveReportForProductSlug(slug: string): PublishedAnalysisReport | null {
  const id = PRODUCT_SLUG_TO_REPORT_ID[slug]
  if (!id) return null
  return publishedAnalysisReports.find((report) => report.id === id) ?? null
}

export function isPublishedArchivePdf(href: string | null | undefined): boolean {
  if (!href) return false
  const path = href.split('?')[0]
  return publishedAnalysisReports.some((report) => report.pdfHref === path)
}

/** Ürün sayfası: tür, tarih, rapor no. Sayısal rapor içeriği burada yok. */
export function archiveCitation(report: PublishedAnalysisReport, locale: AnalysisLocale = 'tr') {
  const name = locale === 'en' ? report.productEn : report.product
  const reportLabel = locale === 'en' ? 'Report No' : 'Rapor No'
  return {
    identity: `${name} · ${report.date} · ${reportLabel} ${report.reportNo}`,
    note: report.batchLinked ? null : locale === 'en' ? ANALYSIS_ARCHIVE_NOTE_EN : ANALYSIS_ARCHIVE_NOTE,
    link: locale === 'en' ? ANALYSIS_ARCHIVE_LINK_EN : ANALYSIS_ARCHIVE_LINK,
  }
}
