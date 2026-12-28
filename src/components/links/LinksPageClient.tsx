'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n/locale'
import type { LinksFeaturedCard } from '@/lib/links-featured-resolve'
import {
  trackLinksClick,
  trackLinksPageView,
} from '@/lib/links-attribution'
import SignatureMark from '@/components/brand-ui/SignatureMark'
import {
  HEPSIBURADA_STORE_URL,
  INSTAGRAM_URL,
  SITE_DIRECTIONS_URL,
  SITE_EMAILS,
  SITE_WHATSAPP_URL,
  TRENDYOL_STORE_URL,
  mailto,
} from '@/lib/site-contact'

const PATH = '/links'

function localePath(path: string, locale: Locale): string {
  return locale === 'en' ? `/en${path}` : path
}

function whatsappSupportHref(locale: Locale): string {
  const text =
    locale === 'en'
      ? 'Hello, I would like information about Dr. Şenol products and help choosing the right one for me.'
      : 'Merhaba, Dr. Şenol ürünleri hakkında bilgi almak ve kendime uygun ürünü seçmek istiyorum.'
  return `${SITE_WHATSAPP_URL}?text=${encodeURIComponent(text)}`
}

type Copy = {
  brandSince: string
  allProducts: string
  directionsBtn: string
  directionsSub: string
  whatsappTitle: string
  whatsappBtn: string
  channelsTitle: string
  trust: { id: string; label: string; href?: string; external?: boolean }[]
  footer: { href: string; label: string; external?: boolean; lang?: 'en' }[]
  langLabel: string
  metaPlace: string
}

function copyFor(locale: Locale): Copy {
  if (locale === 'en') {
    return {
      brandSince: 'Since 1985 · Saitabat Village, Bursa',
      allProducts: 'Explore the full collection →',
      directionsBtn: 'Get directions',
      directionsSub: 'Saitabat Village, Bursa',
      whatsappTitle: 'Not sure which product to choose?',
      whatsappBtn: 'Ask us on WhatsApp',
      channelsTitle: 'Our other stores',
      trust: [
        { id: 'since', label: 'Beekeeping since 1985' },
        { id: 'place', label: 'Saitabat Village, Bursa' },
        { id: 'analysis', label: 'Lab reports', href: '/en/analizler' },
        { id: 'pay', label: 'Secure checkout' },
      ],
      footer: [
        { href: '/en/hikaye', label: 'Our story' },
        { href: '/en/siparis-takibi', label: 'Order tracking' },
        { href: SITE_DIRECTIONS_URL, label: 'Directions', external: true, lang: 'en' },
        { href: INSTAGRAM_URL, label: 'Instagram', external: true, lang: 'en' },
        { href: mailto(SITE_EMAILS.hello), label: SITE_EMAILS.hello, external: true, lang: 'en' },
      ],
      langLabel: 'Language',
      metaPlace: 'Saitabat Village · Bursa',
    }
  }

  return {
    brandSince: "1985'ten beri · Saitabat Köyü, Bursa",
    allProducts: 'Tüm ürünleri keşfet →',
    directionsBtn: 'Yol tarifi al',
    directionsSub: 'Saitabat Köyü, Bursa',
    whatsappTitle: 'Hangi ürünü seçeceğine karar veremedin mi?',
    whatsappBtn: "WhatsApp'tan bize sor",
    channelsTitle: 'Diğer satış kanallarımız',
    trust: [
      { id: 'since', label: "1985'ten beri arıcılık" },
      { id: 'place', label: 'Saitabat Köyü, Bursa' },
      { id: 'analysis', label: 'Analiz raporlarımız', href: '/analizler' },
      { id: 'pay', label: 'Güvenli ödeme' },
    ],
    footer: [
      { href: '/hikaye', label: 'Hikâyemiz' },
      { href: '/siparis-takibi', label: 'Sipariş takibi' },
      { href: SITE_DIRECTIONS_URL, label: 'Yol tarifi', external: true, lang: 'en' },
      { href: INSTAGRAM_URL, label: 'Instagram', external: true, lang: 'en' },
      { href: mailto(SITE_EMAILS.hello), label: 'E-posta', external: true, lang: 'en' },
    ],
    langLabel: 'Dil',
    metaPlace: 'Saitabat Köyü · Bursa',
  }
}

export default function LinksPageClient({
  locale,
  sectionTitle,
  cards,
  englishStorefrontHidden,
}: {
  locale: Locale
  sectionTitle: string
  cards: LinksFeaturedCard[]
  englishStorefrontHidden: boolean
}) {
  const copy = copyFor(locale)

  useEffect(() => {
    trackLinksPageView()
  }, [])

  return (
    <main className="lt brand-ui">
      <style>{`
        .lt {
          min-height: 100dvh;
          background: var(--color-surface);
          color: var(--color-on-surface);
          display: flex;
          justify-content: center;
          padding:
            max(12px, env(safe-area-inset-top))
            16px
            max(24px, env(safe-area-inset-bottom));
        }
        .lt-inner {
          width: 100%;
          max-width: 420px;
          display: flex;
          flex-direction: column;
          padding-top: clamp(4px, 1.5vh, 20px);
          padding-bottom: 16px;
        }
        .lt-lang {
          display: flex;
          align-self: center;
          gap: 4px;
          margin: 0 0 16px;
          padding: 4px;
          border: 1px solid var(--color-outline);
          background: var(--color-surface-container-lowest);
          border-radius: var(--brand-radius-pill);
        }
        .lt-lang a {
          min-width: 72px;
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 16px;
          text-decoration: none;
          font-family: var(--font-nav-caps);
          font-size: var(--text-nav-caps);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-on-surface-variant);
          border-radius: var(--brand-radius-pill);
          -webkit-tap-highlight-color: transparent;
        }
        .lt-lang a[aria-current="page"] {
          background: var(--color-primary);
          color: var(--color-on-primary);
        }
        .lt-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          text-decoration: none;
          color: inherit;
          margin-bottom: 18px;
        }
        .lt-logo {
          display: block;
          width: clamp(95px, 28vw, 117px);
          height: auto;
          margin-bottom: 2px;
        }
        .lt-kicker {
          margin-top: 10px;
          font-family: var(--font-nav-caps);
          font-size: var(--text-nav-caps);
          font-weight: var(--text-nav-caps--font-weight);
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--color-honey-amber-text);
        }
        .lt-place {
          margin-top: 6px;
          font-family: var(--font-body-sm);
          font-size: var(--text-body-sm);
          font-weight: var(--text-body-sm--font-weight);
          letter-spacing: var(--text-body-sm--letter-spacing);
          color: var(--color-on-surface-variant);
        }
        .lt-section-title {
          margin: 0 0 12px;
          font-family: var(--font-headline-lg);
          font-weight: 500;
          font-size: clamp(1.125rem, 1rem + 0.5vw, 1.25rem);
          line-height: 1.2;
          letter-spacing: -0.01em;
          text-align: left;
        }
        .lt-products {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .lt-prod {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 76px;
          padding: 10px 12px;
          text-decoration: none;
          color: var(--color-on-surface);
          background: var(--color-surface-container-lowest);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg);
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        .lt-prod:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }
        .lt-prod:active {
          border-color: var(--color-primary);
        }
        .lt-prod-thumb {
          width: 56px;
          height: 56px;
          flex: 0 0 56px;
          border-radius: var(--brand-radius-md);
          overflow: hidden;
          background: var(--color-surface-container);
          position: relative;
        }
        .lt-prod-thumb img {
          object-fit: contain;
        }
        .lt-prod-body {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .lt-prod-name {
          font-family: var(--font-body-sm);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.25;
        }
        .lt-prod-sub,
        .lt-prod-size {
          font-family: var(--font-body-sm);
          font-size: var(--text-body-sm);
          color: var(--color-on-surface-variant);
          line-height: 1.35;
        }
        .lt-prod-sub-part {
          white-space: nowrap;
        }
        .lt-prod-prices {
          margin-top: 2px;
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 6px;
          row-gap: 4px;
        }
        .lt-prod-prices .badge-discount {
          flex-shrink: 0;
          align-self: center;
        }
        .lt-prod-compare {
          font-family: var(--font-body-sm);
          font-size: var(--text-body-sm);
          color: var(--color-on-surface-variant);
          text-decoration: line-through;
        }
        .lt-prod-price {
          font-family: var(--font-nav-caps);
          font-size: 12px;
          letter-spacing: 0.06em;
          color: var(--color-honey-amber-text);
        }
        .lt-go {
          width: 16px;
          height: 16px;
          flex: 0 0 16px;
          opacity: 0.55;
        }
        .lt-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 14px;
          min-height: 52px;
          padding: 14px 18px;
          text-decoration: none;
          font-family: var(--font-body-sm);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.01em;
          text-align: center;
          color: var(--color-on-primary);
          background: var(--color-primary);
          border: 1px solid var(--color-primary);
          border-radius: var(--brand-radius-lg);
          -webkit-tap-highlight-color: transparent;
        }
        .lt-cta:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }
        .lt-dir {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
          min-height: 52px;
          padding: 12px 16px;
          text-decoration: none;
          color: var(--color-on-surface);
          background: var(--color-surface-container-lowest);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg);
          -webkit-tap-highlight-color: transparent;
        }
        .lt-dir:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }
        .lt-dir:active {
          border-color: var(--color-honey-amber-text);
        }
        .lt-dir-main {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .lt-dir-ico {
          width: 20px;
          height: 20px;
          flex: 0 0 20px;
          color: var(--color-honey-amber-text);
        }
        .lt-dir-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
          min-width: 0;
        }
        .lt-dir-label {
          font-family: var(--font-body-sm);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.01em;
          line-height: 1.25;
        }
        .lt-dir-sub {
          font-family: var(--font-body-sm);
          font-size: 11px;
          font-weight: 400;
          line-height: 1.3;
          color: var(--color-on-surface-variant);
        }
        .lt-dir-arrow {
          flex: 0 0 auto;
          font-family: var(--font-body-sm);
          font-size: 14px;
          color: var(--color-on-surface-variant);
          opacity: 0.85;
        }
        .lt-wa {
          margin-top: 16px;
          padding: 16px 14px;
          text-align: center;
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-lg);
          background: var(--color-surface-container-lowest);
        }
        .lt-wa-title {
          margin: 0 0 12px;
          font-family: var(--font-body-sm);
          font-size: var(--text-body-sm);
          line-height: 1.4;
          color: var(--color-on-surface);
        }
        .lt-wa-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 48px;
          padding: 0 20px;
          text-decoration: none;
          font-family: var(--font-body-sm);
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0;
          color: var(--color-on-surface);
          border: 1px solid var(--color-outline);
          border-radius: var(--brand-radius-pill);
          background: var(--color-surface);
        }
        .lt-trust {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 12px;
          margin-top: 20px;
          padding: 0;
          list-style: none;
        }
        .lt-trust li {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-family: var(--font-body-sm);
          font-size: 11px;
          line-height: 1.35;
          color: var(--color-on-surface-variant);
        }
        .lt-trust a {
          color: inherit;
          text-decoration: none;
        }
        .lt-trust a:hover { color: var(--color-honey-amber-text); }
        .lt-trust-ico {
          width: 16px;
          height: 16px;
          flex: 0 0 16px;
          margin-top: 1px;
          color: var(--color-honey-amber-text);
        }
        .lt-channels {
          margin-top: 22px;
          text-align: center;
        }
        .lt-channels-title {
          margin: 0 0 10px;
          font-family: var(--font-nav-caps);
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-on-surface-variant);
        }
        .lt-channels-row {
          display: flex;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .lt-channel {
          font-family: var(--font-body-sm);
          font-size: 12px;
          color: var(--color-on-surface-variant);
          text-decoration: none;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          gap: 2px;
        }
        .lt-channel:hover { color: var(--color-honey-amber-text); }
        .lt-foot {
          margin-top: 22px;
          padding-top: 8px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px 10px;
          text-align: center;
        }
        .lt-foot a {
          font-family: var(--font-body-sm);
          font-size: 12px;
          color: var(--color-on-surface-variant);
          text-decoration: none;
          min-height: 40px;
          display: inline-flex;
          align-items: center;
        }
        .lt-foot a:hover { color: var(--color-honey-amber-text); }
        .lt-dot { color: var(--color-outline); user-select: none; }
      `}</style>

      <div className="lt-inner">
        {englishStorefrontHidden ? null : (
          <nav className="lt-lang" aria-label={copy.langLabel}>
            <Link
              href={PATH}
              hrefLang="tr"
              lang="tr"
              aria-current={locale === 'tr' ? 'page' : undefined}
            >
              TR
            </Link>
            <Link
              href={`/en${PATH}`}
              hrefLang="en"
              lang="en"
              aria-current={locale === 'en' ? 'page' : undefined}
            >
              EN
            </Link>
          </nav>
        )}

        <Link href={localePath('/', locale)} className="lt-brand" aria-label="Dr. Şenol">
          <SignatureMark tone="forest" className="lt-logo" />
          <span className="lt-kicker" lang="en">
            The Honey Scientist
          </span>
          <span className="lt-place" lang={locale}>
            {copy.brandSince}
          </span>
        </Link>

        <h1 className="lt-section-title">{sectionTitle}</h1>

        <ul className="lt-products">
          {cards.map((card) => (
            <li key={card.id}>
              <Link
                href={card.href}
                className="lt-prod"
                onClick={() =>
                  trackLinksClick('featured_product', {
                    productId: card.id,
                    productSlug: card.slug,
                    productName: card.name,
                    position: card.position,
                  })
                }
              >
                <span className="lt-prod-thumb">
                  {card.imageSrc ? (
                    <Image
                      src={card.imageSrc}
                      alt={card.imageAlt}
                      fill
                      sizes="56px"
                      style={{ objectFit: 'contain' }}
                    />
                  ) : null}
                </span>
                <span className="lt-prod-body">
                  <span className="lt-prod-name" lang={card.nameLang}>
                    {card.name}
                  </span>
                  {card.subtitle ? (
                    <span className="lt-prod-sub">
                      <SubtitleLine text={card.subtitle} />
                    </span>
                  ) : null}
                  {card.sizeLabel ? <span className="lt-prod-size">{card.sizeLabel}</span> : null}
                  {card.price ? (
                    <span className="lt-prod-prices">
                      {card.discountLabel ? (
                        <span className="badge-discount">{card.discountLabel}</span>
                      ) : null}
                      {card.comparePrice ? (
                        <span className="lt-prod-compare">{card.comparePrice}</span>
                      ) : null}
                      <span className="lt-prod-price">{card.price}</span>
                    </span>
                  ) : null}
                </span>
                <ChevronIcon />
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href={localePath('/koleksiyon', locale)}
          className="lt-cta"
          lang={locale === 'en' ? 'en' : undefined}
          onClick={() => trackLinksClick('all_products')}
        >
          {copy.allProducts}
        </Link>

        <a
          className="lt-dir"
          href={SITE_DIRECTIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          lang={locale}
          onClick={() => trackLinksClick('directions')}
        >
          <span className="lt-dir-main">
            <MapPinIcon />
            <span className="lt-dir-text">
              <span className="lt-dir-label">{copy.directionsBtn}</span>
              <span className="lt-dir-sub">{copy.directionsSub}</span>
            </span>
          </span>
          <span className="lt-dir-arrow" aria-hidden>
            ↗
          </span>
        </a>

        <section className="lt-wa" aria-labelledby="lt-wa-heading">
          <p id="lt-wa-heading" className="lt-wa-title">
            {copy.whatsappTitle}
          </p>
          <a
            className="lt-wa-btn"
            href={whatsappSupportHref(locale)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackLinksClick('whatsapp')}
          >
            {copy.whatsappBtn}
          </a>
        </section>

        <ul className="lt-trust" aria-label={locale === 'en' ? 'Trust' : 'Güven'}>
          {copy.trust.map((row) => (
            <li key={row.id}>
              <TrustIcon id={row.id} />
              {row.href ? (
                <a
                  href={row.href}
                  {...(row.external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  onClick={() =>
                    row.id === 'analysis' ? trackLinksClick('trust_analysis') : undefined
                  }
                >
                  {row.label}
                </a>
              ) : (
                <span>{row.label}</span>
              )}
            </li>
          ))}
        </ul>

        <div className="lt-channels">
          <p className="lt-channels-title">{copy.channelsTitle}</p>
          <div className="lt-channels-row">
            <a
              className="lt-channel"
              href={TRENDYOL_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              lang="en"
              onClick={() => trackLinksClick('trendyol')}
            >
              Trendyol <span aria-hidden>↗</span>
            </a>
            <a
              className="lt-channel"
              href={HEPSIBURADA_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              lang="en"
              onClick={() => trackLinksClick('hepsiburada')}
            >
              Hepsiburada <span aria-hidden>↗</span>
            </a>
          </div>
        </div>

        <footer className="lt-foot">
          {copy.footer.map((link, i) => (
            <span key={link.href} style={{ display: 'contents' }}>
              {i > 0 ? (
                <span className="lt-dot" aria-hidden>
                  ·
                </span>
              ) : null}
              {link.external ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  lang={link.lang}
                  onClick={() => trackLinksClick('footer', { link: link.label })}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  href={link.href}
                  onClick={() => trackLinksClick('footer', { link: link.label })}
                >
                  {link.label}
                </Link>
              )}
            </span>
          ))}
        </footer>
      </div>
    </main>
  )
}

function SubtitleLine({ text }: { text: string }) {
  const parts = text.split('·').map((p) => p.trim()).filter(Boolean)
  if (parts.length <= 1) return <>{text}</>
  return (
    <>
      {parts.map((part, i) => (
        <span key={`${i}-${part}`}>
          {i > 0 ? <span aria-hidden> · </span> : null}
          <span className="lt-prod-sub-part">{part}</span>
        </span>
      ))}
    </>
  )
}

function MapPinIcon() {
  return (
    <svg
      className="lt-dir-ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5s5.5-4.6 5.5-9.1A5.5 5.5 0 0 0 6.5 11.4C6.5 15.9 12 20.5 12 20.5z" />
      <circle cx="12" cy="11.2" r="1.8" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg className="lt-go" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 3.5 10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrustIcon({ id }: { id: string }) {
  const common = {
    className: 'lt-trust-ico',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  if (id === 'analysis') {
    return (
      <svg {...common}>
        <path d="M9 3h6v4H9z" />
        <path d="M8 7h8v14H8z" />
        <path d="M10 11h4M10 15h4M10 19h2" />
      </svg>
    )
  }
  if (id === 'pay') {
    return (
      <svg {...common}>
        <rect x="4" y="7" width="16" height="11" rx="2" />
        <path d="M4 11h16" />
      </svg>
    )
  }
  if (id === 'place') {
    return (
      <svg {...common}>
        <path d="M12 20.5s5.5-4.6 5.5-9.1A5.5 5.5 0 0 0 6.5 11.4C6.5 15.9 12 20.5 12 20.5z" />
        <circle cx="12" cy="11.2" r="1.8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M12 3v3" />
      <path d="M8 6h8" />
      <path d="M6 9h12v10H6z" />
      <path d="M9 13h6" />
    </svg>
  )
}