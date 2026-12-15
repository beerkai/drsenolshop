// ═══════════════════════════════════════════════════════════════
// Ürün sayfası güven şeridi — yalnızca sitede zaten duran bilgiler.
// Hasat iddiası yazılmaz; sınırlı parti notu ürün alanından gelir.
// ═══════════════════════════════════════════════════════════════

import { Link } from '@/i18n/navigation'
import ArchiveReportCitation from '@/components/analizler/ArchiveReportCitation'
import { ANALYSIS_ARCHIVE_LINK, archiveReportForProductSlug, isPublishedArchivePdf } from '@/lib/published-analysis-reports'
import { SITE_WHATSAPP_DISPLAY, SITE_WHATSAPP_URL } from '@/lib/site-contact'
import { SHIPPING_CUTOFF, SHIPPING_WINDOW } from '@/lib/shipping-copy'
import { SHIPPING_FLAT_FEE, SHIPPING_FREE_THRESHOLD } from '@/lib/shipping-policy'
import { formatPrice } from '@/types'

interface Props {
  productSlug: string
  labReportUrl: string | null
  limitedBatchLabel: string | null
  originLocation: string | null
  className?: string
}

export default function ProductTrustPanel({
  productSlug,
  labReportUrl,
  limitedBatchLabel,
  originLocation,
  className = '',
}: Props) {
  const note = limitedBatchLabel?.trim() || null
  const origin = originLocation?.trim() || null
  const archive = archiveReportForProductSlug(productSlug)
  const batchUrl = labReportUrl && !isPublishedArchivePdf(labReportUrl) ? labReportUrl : null

  return (
    <section
      className={`w-full border-t border-hairline-light bg-surface-container-low ed-section-y-sm ${className}`}
    >
      <div className="ed-section-inner">
        <p className="mb-space-md font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-honey-amber-text">
          Satın almadan önce
        </p>
        <ul className="grid grid-cols-1 gap-px bg-hairline-light sm:grid-cols-2 lg:grid-cols-4">
          <li className="bg-surface-container-low p-space-md">
            <p className="mb-1 font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface">
              Laboratuvar
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Elimizdeki akredite laboratuvar raporları analizler sayfasında yayımlanır.
            </p>
            {archive ? (
              <ArchiveReportCitation
                slug={productSlug}
                className="mt-space-sm font-editorial-caption text-editorial-caption text-on-surface"
                linkClassName="text-on-surface underline decoration-honey-amber underline-offset-4"
              />
            ) : null}
            <p className="mt-space-sm font-editorial-caption text-editorial-caption">
              {batchUrl ? (
                <>
                  <a
                    href={batchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-on-surface underline decoration-honey-amber underline-offset-4"
                  >
                    Bu ürünün analiz belgesi
                  </a>
                  {' · '}
                </>
              ) : null}
              {archive ? null : (
                <>
                  <Link href="/analizler" className="text-on-surface underline decoration-honey-amber underline-offset-4">
                    {ANALYSIS_ARCHIVE_LINK}
                  </Link>
                  {' · '}
                </>
              )}
              <Link href="/bilim-yaklasimimiz" className="text-on-surface underline decoration-honey-amber underline-offset-4">
                Bilim yaklaşımımız
              </Link>
            </p>
          </li>

          <li className="bg-surface-container-low p-space-md">
            <p className="mb-1 font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface">
              Dr. Şenol
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              1985&apos;ten beri Saitabat Köyü&apos;nde, Uludağ eteklerinde arıcılık.
              {origin ? ` Menşe: ${origin}.` : ''}
            </p>
            <p className="mt-space-sm font-editorial-caption text-editorial-caption">
              <Link href="/hikaye" className="text-on-surface underline decoration-honey-amber underline-offset-4">
                Bal Bilimcisi&apos;nin hikâyesi
              </Link>
            </p>
          </li>

          <li className="bg-surface-container-low p-space-md">
            <p className="mb-1 font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface">
              Kargo ve iade
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {formatPrice(SHIPPING_FREE_THRESHOLD)} ve üzeri kargo ücretsiz, altında{' '}
              {formatPrice(SHIPPING_FLAT_FEE)}. {SHIPPING_CUTOFF}&apos;e kadar onaylanan ödemeler aynı iş
              günü çıkar; teslimat tipik olarak {SHIPPING_WINDOW}. Teslimden itibaren 14 gün cayma hakkı.
            </p>
            <p className="mt-space-sm font-editorial-caption text-editorial-caption">
              <Link href="/kargo-teslimat" className="text-on-surface underline decoration-honey-amber underline-offset-4">
                Kargo
              </Link>
              {' · '}
              <Link href="/iade-degisim" className="text-on-surface underline decoration-honey-amber underline-offset-4">
                İade
              </Link>
            </p>
          </li>

          <li className="bg-surface-container-low p-space-md">
            <p className="mb-1 font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface">
              Ödeme
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Kart ödemesi PayTR 3D Secure ile alınır. Kart bilgisi bu sitede saklanmaz.
            </p>
            <p className="mt-space-sm font-editorial-caption text-editorial-caption">
              <a
                href={SITE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-on-surface underline decoration-honey-amber underline-offset-4"
              >
                WhatsApp · {SITE_WHATSAPP_DISPLAY}
              </a>
            </p>
          </li>
        </ul>

        {note ? (
          <p className="mt-space-md border border-hairline-light bg-surface px-space-md py-space-sm font-body-sm text-body-sm text-on-surface">
            {note}
          </p>
        ) : null}
      </div>
    </section>
  )
}