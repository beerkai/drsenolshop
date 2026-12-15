// ═══════════════════════════════════════════════════════════════
// Sitede yayımlanan laboratuvar analiz raporları (statik dosyalar).
// PDF'ler public/analizler/ altında; worker paketine girmez, statik
// varlık olarak sunulur. Değerler yalnızca raporlardan alınmıştır.
// ═══════════════════════════════════════════════════════════════

export interface PublishedAnalysisReport {
  id: string
  /** Ürün adı */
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
  /** Rapordan alınan öne çıkan değerler (TR / EN) */
  highlights: { label: string; labelEn: string; value: string }[]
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
    highlights: [
      { label: 'Rutubet', labelEn: 'Moisture', value: '%12,59' },
      { label: 'Şeker', labelEn: 'Sugar', value: '%58,76' },
      { label: 'Protein', labelEn: 'Protein', value: '%0,31' },
    ],
  },
]
