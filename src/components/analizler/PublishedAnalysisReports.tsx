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
    view: 'Görüntüle',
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
      <ul className="analiz-pub-list" aria-labelledby={headingId}>
        {publishedAnalysisReports.map((r) => {
          const name = en ? r.productEn : r.product
          return (
            <li key={r.id} className="analiz-pub-card">
              <a
                className="analiz-pub-thumb"
                href={r.pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} — ${t.view} (PDF)`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.thumbSrc} alt="" width={480} height={677} loading="lazy" decoding="async" />
              </a>
              <div className="analiz-pub-body">
                <p className="analiz-pub-kicker">
                  {t.report} {r.reportNo} · {r.date}
                </p>
                <h3 className="analiz-pub-title">{name}</h3>
                {r.batchLinked ? null : (
                  <p className="analiz-pub-scope">{en ? ANALYSIS_ARCHIVE_NOTE_EN : ANALYSIS_ARCHIVE_NOTE}</p>
                )}
                <p className="analiz-pub-lab">
                  {r.lab} · {r.accreditation}
                </p>
                <dl className="analiz-pub-values">
                  {r.highlights.map((h) => (
                    <div key={h.label}>
                      <dt>{en ? h.labelEn : h.label}</dt>
                      <dd>{h.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="analiz-pub-actions">
                  <a className="analiz-pub-btn" href={r.pdfHref} target="_blank" rel="noopener noreferrer">
                    {t.view} <span lang="en">PDF</span>
                  </a>
                  <a className="analiz-pub-link" href={r.pdfHref} download={r.downloadName}>
                    {t.download} ({r.pages} {en ? 'pages' : 'sayfa'} · {r.sizeLabel})
                  </a>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const styles = `
  .analiz-pub { margin: 8px 0 36px; }
  .analiz-pub--compact { margin: 4px 0 0; max-width: 32rem; }
  .analiz-pub-head { margin-bottom: 12px; }
  .analiz-pub-eyebrow {
    display: block;
    font-family: var(--font-nav-caps), 'DM Sans', sans-serif;
    font-size: 11px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-honey-amber-text);
  }
  .analiz-pub-intro {
    margin: 6px 0 0;
    font-family: var(--font-body-md), sans-serif;
    font-size: 13px;
    line-height: 1.5;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .analiz-pub:not(.analiz-pub--compact) .analiz-pub-list { margin-bottom: 28px; }
  @media (min-width: 768px) {
    .analiz-pub:not(.analiz-pub--compact) .analiz-pub-list { grid-template-columns: repeat(3, 1fr); }
  }
  .analiz-pub-card {
    display: grid;
    grid-template-columns: 84px 1fr;
    gap: 16px;
    padding: 16px;
    border: 1px solid var(--color-hairline-light);
    border-radius: var(--brand-radius-lg, 0.75rem);
    background: var(--color-surface-container-lowest, var(--color-surface));
  }
  .analiz-pub:not(.analiz-pub--compact) .analiz-pub-card { grid-template-columns: 110px 1fr; padding: 20px; }
  @media (min-width: 768px) {
    .analiz-pub:not(.analiz-pub--compact) .analiz-pub-card { grid-template-columns: 1fr; }
  }
  .analiz-pub-thumb {
    display: block;
    align-self: start;
    border: 1px solid var(--color-hairline-light);
    background: #fff;
    overflow: hidden;
  }
  .analiz-pub-thumb img { display: block; width: 100%; height: auto; }
  @media (min-width: 768px) {
    .analiz-pub:not(.analiz-pub--compact) .analiz-pub-thumb { max-width: 180px; }
  }
  .analiz-pub-body { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .analiz-pub-kicker {
    margin: 0;
    font-family: var(--font-nav-caps), 'DM Sans', sans-serif;
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-title {
    margin: 0;
    font-family: var(--font-headline-md), 'Source Serif 4', Georgia, serif;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.2;
    color: var(--color-on-surface);
  }
  .analiz-pub-scope {
    margin: 0;
    font-family: var(--font-body-md), sans-serif;
    font-size: 12px;
    line-height: 1.45;
    color: var(--color-on-surface);
  }
  .analiz-pub-lab {
    margin: 0;
    font-family: var(--font-body-md), sans-serif;
    font-size: 12px;
    line-height: 1.4;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-values {
    margin: 4px 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
  }
  .analiz-pub-values div { display: flex; gap: 4px; align-items: baseline; }
  .analiz-pub-values dt {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--color-on-surface-variant);
  }
  .analiz-pub-values dd {
    margin: 0;
    font-size: 13px;
    color: var(--color-on-surface);
  }
  .analiz-pub-actions {
    margin-top: 6px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
  }
  .analiz-pub-btn {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 9999px;
    border: 1px solid var(--color-primary);
    background: var(--color-primary);
    font-family: var(--font-nav-caps), 'DM Sans', sans-serif;
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-on-primary);
    text-decoration: none;
  }
  .analiz-pub-btn:hover { opacity: 0.92; }
  .analiz-pub-link {
    font-size: 12px;
    color: var(--color-on-surface-variant);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .analiz-pub-link:hover { color: var(--color-honey-amber); }
`
