import type { Metadata } from 'next'
import StaticPageLayout from '@/components/StaticPageLayout'
import { withCanonical } from '@/lib/seo'
import { isGoldyliumStorefront } from '@/lib/brand/storefront'
import { getLegalCompany } from '@/lib/legal-info'
import { P, Eyebrow, InfoBox } from '@/components/StaticContent'
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  SITE_ADDRESS_LINE,
  SITE_ADDRESS_LOCALITY,
  SITE_DIRECTIONS_URL,
  SITE_EMAILS,
  SITE_WHATSAPP_DISPLAY,
  SITE_WHATSAPP_URL,
  mailto,
} from '@/lib/site-contact'

export const dynamic = 'force-static'

export const metadata: Metadata = withCanonical('/iletisim', {
  title: 'İletişim',
  description: isGoldyliumStorefront()
    ? 'Sipariş ve destek için Goldylium iletişim bilgileri.'
    : 'Sipariş, destek ve genel sorular için iletişim bilgileri. Saitabat, Bursa.',
})

export default function IletisimPage() {
  const gold = isGoldyliumStorefront()
  const co = getLegalCompany()
  const emails = gold
    ? {
        hello: co.email || 'hello@goldylium.com',
        destek: 'destek@goldylium.com',
        siparis: 'siparis@goldylium.com',
      }
    : SITE_EMAILS

  return (
    <StaticPageLayout
      eyebrow="Yardım · İletişim"
      title="Bize"
      titleAccent="ulaşın."
      intro={
        gold
          ? 'İş günlerinde en kısa sürede dönüyoruz.'
          : "Saitabat'tan, iş günlerinde en kısa sürede dönüyoruz."
      }
      breadcrumbs={[{ label: 'İletişim' }]}
    >
      <Eyebrow>İletişim Bilgileri</Eyebrow>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '16px',
          margin: '32px 0',
        }}
      >
        <InfoBox title="Adres">
          {gold ? (
            co.address
          ) : (
            <>
              {SITE_ADDRESS_LINE}
              <br />
              {SITE_ADDRESS_LOCALITY}
            </>
          )}
          <br />
          <a
            href={SITE_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              marginTop: '14px',
              padding: '8px 14px',
              border: '1px solid var(--color-honey-amber)',
              color: 'var(--color-honey-amber)',
              textDecoration: 'none',
              fontSize: '11px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            <span lang="en">Google</span>
            {' '}ile yol tarifi alın
          </a>
        </InfoBox>

        {gold && !co.phone ? null : (
        <InfoBox title="Telefon">
          <a
            href={gold ? `tel:${co.phone.replace(/\D/g, '')}` : SITE_WHATSAPP_URL}
            target={gold ? undefined : '_blank'}
            rel={gold ? undefined : 'noopener noreferrer'}
            style={{ color: 'var(--color-honey-amber)', textDecoration: 'none' }}
          >
            {gold ? co.phone : SITE_WHATSAPP_DISPLAY}
          </a>
          {gold ? null : (
            <>
              <br />
              <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>WhatsApp ile yazın</span>
            </>
          )}
        </InfoBox>
        )}

        <InfoBox title="E-posta">
          Genel:{' '}
          <a href={mailto(emails.hello)} style={{ color: 'var(--color-honey-amber)', textDecoration: 'none' }} lang="en">
            {emails.hello}
          </a>
          <br />
          Destek:{' '}
          <a href={mailto(emails.destek)} style={{ color: 'var(--color-honey-amber)', textDecoration: 'none' }} lang="en">
            {emails.destek}
          </a>
          <br />
          Sipariş:{' '}
          <a href={mailto(emails.siparis)} style={{ color: 'var(--color-honey-amber)', textDecoration: 'none' }} lang="en">
            {emails.siparis}
          </a>
        </InfoBox>

      </div>

      {gold ? null : <Eyebrow>Sosyal Medya</Eyebrow>}
      {gold ? null : (
      <P>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--color-honey-amber)', textDecoration: 'none', marginRight: '24px' }}
          lang="en"
        >
          {INSTAGRAM_HANDLE}
        </a>
        <a
          href="https://youtube.com/@drsenol"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--color-honey-amber)', textDecoration: 'none' }}
          lang="en"
        >
          YouTube
        </a>
      </P>
      )}
    </StaticPageLayout>
  )
}
