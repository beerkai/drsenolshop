import type { Locale } from '@/lib/i18n/types'
import {
  ANALYSIS_ARCHIVE_NOTE,
  ANALYSIS_ARCHIVE_NOTE_EN,
  publishedAnalysisReports,
} from '@/lib/published-analysis-reports'

interface Props {
  locale?: Locale
  /** compact: ana sayfa analiz bölümü içindeki liste */
  variant?: 'compact' | 'grid'
  headingId?: string
}

const copy = {
  tr: {
    eyebrow: 'Laboratuvar Raporları',
    title: 'Analiz raporlarımızı inceleyin',
    intro: 'TÜRKAK akreditasyonlu Nanolab Akademi laboratuvarının 10.06.2021 tarihli besin değeri analiz raporları (TR + EN).',
    view: "PDF'yi aç",
    download: 'İndir',
    report: 'Rapor No',
    all: 'Tüm analizler sayfası',
  },
  en: {
    eyebrow: 'Laboratory Reports',
    title: 'View our analysis reports',
    intro: 'Nutrition analysis reports dated 10.06.2021 from TÜRKAK-accredited Nanolab Akademi laboratory (TR + EN).',
    view: 'View',
    download: 'Download',
    report: 'Report No',
    all: 'All analyses page',
  },
} as const

export default function PublishedAnalysisReports({ locale = 'tr', variant = 'grid', headingId }: Props) {
  const t = copy[locale] ?? copy.tr
  const en = locale === 'en'
  const compact = variant === 'compact'

  return (
    <div className={compact ? 'analiz-pub analiz-pub--compact' : 'analiz-pub'} id={compact ? 'analiz-raporlari' : undefined}>
      <style>{styles}</style>
      {compact ? (
        <div className="analiz-pub-head">
          <span className="analiz-pub-eyebrow">{t.eyebrow}</span>
          <p className="analiz-pub-intro">{t.intro}</p>
        </div>
      ) : null}
      <div className="analiz-pub-table-wrap">
        <table className="analiz-pub-table" aria-labelledby={headingId}>
          <caption className="sr-only">{t.title}</caption>
          <thead>
            <tr>
              <th scope="col">{en ? 'Honey type' : 'Bal türü'}</th>
              <th scope="col">{t.report}</th>
              <th scope="col">{en ? 'Key values' : 'Öne çıkan değerler'}</th>
              <th scope="col">{en ? 'Document' : 'Belge'}</th>
            </tr>
          </thead>
          <tbody>
            {publishedAnalysisReports.map((r) => {
              const name = en ? r.productEn : r.product
              const values = r.highlights
                .map((h) => `${en ? h.labelEn : h.label}: ${h.value}`)
                .join(' · ')
              return (
                <tr key={r.id}>
                  <td>
                    <span className="analiz-pub-table-title">{name}</span>
                    {r.batchLinked ? null : (
                      <p className="analiz-pub-scope">{en ? ANALYSIS_ARCHIVE_NOTE_EN : ANALYSIS_ARCHIVE_NOTE}</p>
                    )}
                  </td>
                  <td className="analiz-pub-table-meta">
                    {r.reportNo}
                    <span className="analiz-pub-table-date">{r.date}</span>
                  </td>
                  <td className="analiz-pub-table-values">{values}</td>
                  <td>
                    <a className="analiz-pub-link-inline" href={r.pdfHref} target="_blank" rel="noopener noreferrer">
                      {t.view}
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const styles = `
  .analiz-pub { margin: 8px 0 24px; }
  .analiz-pub--compact { margin: 4px 0 0; max-width: 32rem; }
  .analiz-pub-head { margin-bottom: 12px; }
  .analiz-pub-eyebrow {
    display: block;
    font-family: var(--font-body-sm), sans-serif;
    font-size: 12px;
    color: var(--color-honey-amber-text);
  }
  .analiz-pub-intro {
    margin: 6px 0 0;
    font-family: var(--font-body-md), sans-serif;
    font-size: 13px;
    line-height: 1.5;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--color-hairline-light);
    border-radius: var(--brand-radius-lg, 0.75rem);
  }
  .analiz-pub-table {
    width: 100%;
    border-collapse: collapse;
    font-family: var(--font-body-sm), sans-serif;
    font-size: 13px;
  }
  .analiz-pub-table th,
  .analiz-pub-table td {
    padding: 10px 12px;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--color-hairline-light);
  }
  .analiz-pub-table th {
    font-size: 11px;
    font-weight: 600;
    color: var(--color-on-surface-variant);
    background: var(--color-surface-container-low);
  }
  .analiz-pub-table tr:last-child td { border-bottom: none; }
  .analiz-pub-table-title {
    display: block;
    font-family: var(--font-headline-sm), 'Source Serif 4', Georgia, serif;
    font-size: 16px;
    font-weight: 500;
    color: var(--color-on-surface);
  }
  .analiz-pub-scope {
    margin: 4px 0 0;
    font-size: 11px;
    line-height: 1.4;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-table-meta { white-space: nowrap; color: var(--color-on-surface); }
  .analiz-pub-table-date {
    display: block;
    font-size: 11px;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-table-values { color: var(--color-on-surface-variant); line-height: 1.45; }
  .analiz-pub-link-inline {
    font-size: 13px;
    font-weight: 500;
    color: var(--color-primary);
    text-decoration: underline;
    text-underline-offset: 3px;
    white-space: nowrap;
  }
  .analiz-pub-link-inline:hover { color: var(--color-honey-amber-text); }
  @media (max-width: 640px) {
    .analiz-pub-table thead { display: none; }
    .analiz-pub-table tr { display: block; padding: 4px 0; }
    .analiz-pub-table td { display: block; border: none; padding: 4px 12px 8px; }
  }
`
