'use client'

import Link from 'next/link'
import type { EditorialFooterContent } from '@/types/editorial-home'
import {
  bindContactEmailAddresses,
  HEPSIBURADA_STORE_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  mailto,
  SITE_EMAILS,
  TRENDYOL_STORE_URL,
} from '@/lib/site-contact'
import EditorialFooterNewsletter from '@/components/editorial/EditorialFooterNewsletter'
import EditorialFooterLanguageSwitch from '@/components/editorial/EditorialFooterLanguageSwitch'
import { Container } from '@/components/brand-ui'
import SignatureMark from '@/components/brand-ui/SignatureMark'
import { HOME_LINK_LABEL } from '@/lib/home-hero'
import { isEnglishStorefrontHidden } from '@/lib/i18n/english-storefront'
import { openConsentPreferences } from '@/lib/cookie-consent-storage'

const FALLBACK_LEGAL_LINKS: EditorialFooterContent['legalLinks'] = [
  { label: 'KVKK Aydınlatma Metni', href: '/kvkk-aydinlatma' },
  { label: 'Gizlilik Politikası', href: '/gizlilik-politikasi' },
  { label: 'Çerez Politikası', href: '/cerez-politikasi' },
  { label: 'İade & Değişim', href: '/iade-degisim' },
  { label: 'Kargo Takibi', href: '/siparis-takibi' },
  { label: 'Gönderim Politikası', href: '/kargo-teslimat' },
]

const FALLBACK_EMAILS: EditorialFooterContent['contactEmails'] = [
  { label: 'Genel', address: SITE_EMAILS.hello },
  { label: 'Destek', address: SITE_EMAILS.destek },
  { label: 'Sipariş', address: SITE_EMAILS.siparis },
]

type SiteFooterProps = {
  content: EditorialFooterContent
}

export default function SiteFooter({ content }: SiteFooterProps) {
  const notesColumn = content.columns[3]
  const brandColumn = content.columns[0]
  const legalLinks = content.legalLinks?.length ? content.legalLinks : FALLBACK_LEGAL_LINKS
  const contactEmails = bindContactEmailAddresses(
    content.contactEmails?.length ? content.contactEmails : FALLBACK_EMAILS,
  )
  const instagramLabel = content.instagramHandle.label.includes('@')
    ? content.instagramHandle.label
    : INSTAGRAM_HANDLE
  const instagramHref = content.instagramHandle.href.includes('drsenol.shop')
    ? content.instagramHandle.href
    : INSTAGRAM_URL
  const currencyEnabled = content.currency?.enabled === true

  return (
    <footer className="bg-footer-brand mt-16 w-full border-t border-[var(--brand-color-outline)]/20">
      <Container className="py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 border-b border-[var(--brand-color-outline)]/25 pb-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div className="min-w-0">
            <Link href="/" className="storefront-logo-link mb-4" aria-label={HOME_LINK_LABEL}>
              <SignatureMark tone="cream" className="storefront-logo storefront-logo--footer" />
            </Link>
            <span className="mb-4 block font-headline-sm text-headline-sm text-[var(--brand-color-footer-text)]">
              {brandColumn?.title ?? 'Dr. Şenol'}
            </span>
            {brandColumn?.body ? (
              <p className="mb-4 font-body-sm text-body-sm leading-relaxed text-footer-muted">{brandColumn.body}</p>
            ) : null}
            <p className="font-body-sm text-body-sm">
              <Link
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-footer-muted transition-colors hover:text-footer-accent"
                lang="en"
              >
                {instagramLabel}
              </Link>
            </p>
            <div className="mt-4 flex flex-col gap-2 font-body-sm text-body-sm">
              {isEnglishStorefrontHidden() ? (
                <a
                  href="https://goldylium.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-footer-muted transition-colors hover:text-[var(--brand-color-footer-text)]"
                >
                  Parfümler <span lang="en">Goldylium</span>&apos;da
                </a>
              ) : null}
              <a
                href={TRENDYOL_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-footer-muted transition-colors hover:text-[var(--brand-color-footer-text)]"
                lang="en"
              >
                Trendyol
              </a>
              <a
                href={HEPSIBURADA_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-footer-muted transition-colors hover:text-[var(--brand-color-footer-text)]"
                lang="en"
              >
                Hepsiburada
              </a>
            </div>
          </div>

          {content.columns.slice(1, 3).map((col) => {
            const isCustomerService = /müşteri/i.test(col.title)
            return (
              <div key={col.title} className="min-w-0">
                <span className="mb-4 block font-body-sm text-[0.75rem] font-medium uppercase tracking-[0.14em] text-footer-accent">
                  {col.title}
                </span>
                {col.body ? (
                  <p className="mb-4 font-body-sm text-body-sm leading-relaxed text-footer-muted">{col.body}</p>
                ) : null}
                {col.links ? (
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.href + link.label}>
                        <Link
                          href={link.href}
                          className="font-body-sm text-body-sm text-footer-muted transition-colors hover:text-[var(--brand-color-footer-text)]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {isCustomerService ? (
                  <ul className="mt-4 space-y-1 border-t border-[var(--brand-color-outline)]/25 pt-4">
                    {contactEmails.map((row) => (
                      <li key={row.address} className="font-body-sm text-body-sm text-footer-muted">
                        <span className="text-[var(--brand-color-footer-text)]">{row.label}: </span>
                        <a
                          href={mailto(row.address)}
                          className="transition-colors hover:text-footer-accent"
                          lang="en"
                        >
                          {row.address}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )
          })}

          {notesColumn ? (
            <div>
              <span className="mb-4 block font-body-sm text-[0.75rem] font-medium uppercase tracking-[0.14em] text-footer-accent">
                {notesColumn.title}
              </span>
              {notesColumn.body ? (
                <p className="mb-4 font-body-sm text-body-sm leading-relaxed text-footer-muted">{notesColumn.body}</p>
              ) : null}
              <EditorialFooterNewsletter
                placeholder={content.footerNewsletter.placeholder}
                submitLabel={content.footerNewsletter.submitLabel}
                onDark
              />
            </div>
          ) : null}
        </div>

        <nav
          className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-b border-[var(--brand-color-outline)]/25 py-6"
          aria-label="Yasal ve politikalar"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="font-body-sm text-[0.75rem] text-footer-muted transition-colors hover:text-[var(--brand-color-footer-text)]"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openConsentPreferences}
            data-cookie-preferences-link
            className="cursor-pointer border-0 bg-transparent p-0 font-body-sm text-[0.75rem] text-footer-muted underline-offset-2 transition-colors hover:text-[var(--brand-color-footer-text)] hover:underline"
          >
            Çerez tercihleri
          </button>
        </nav>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-4 md:justify-start">
            <p className="font-body-sm text-[0.75rem] text-footer-muted" lang="en">
              {content.copyright}
            </p>
            <span className="text-footer-muted opacity-40">|</span>
            <Link
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body-sm text-[0.75rem] text-footer-muted transition-colors hover:text-footer-accent"
              lang="en"
            >
              {instagramLabel}
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {isEnglishStorefrontHidden() ? null : <EditorialFooterLanguageSwitch onDark />}
            {currencyEnabled ? (
              <>
                {isEnglishStorefrontHidden() ? null : <span className="text-footer-muted opacity-40">|</span>}
                <div className="flex items-center gap-2 font-body-sm text-[0.75rem] text-footer-muted">
                  <button type="button" className="font-medium text-[var(--brand-color-footer-text)] underline decoration-1 underline-offset-4">
                    {content.currency.primary}
                  </button>
                  <span>/</span>
                  <button type="button" className="transition-colors hover:text-[var(--brand-color-footer-text)]">
                    {content.currency.secondary}
                  </button>
                </div>
              </>
            ) : null}
            {isEnglishStorefrontHidden() && !currencyEnabled ? null : (
              <span className="text-footer-muted opacity-40">|</span>
            )}
            <p className="font-body-sm text-[0.75rem] text-footer-muted">{content.tagline}</p>
          </div>
        </div>
      </Container>
    </footer>
  )
}