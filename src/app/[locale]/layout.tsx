import type { Metadata, Viewport } from 'next';
import { appFontClassName } from '@/lib/fonts/app-fonts';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import '../globals.css';
import { Providers } from '../providers';
import { getHomeContent } from '@/lib/cms/home-content';
import CookieConsent from '@/components/editorial/EditorialCookieConsent';
import Analytics from '@/components/Analytics';
import MetaPixel from '@/components/MetaPixel';
import PresenceBeacon from '@/components/PresenceBeacon';
import { organizationLd, websiteLd, toJsonLdScript } from '@/lib/jsonld';
import { defaultOgImages, withSocialSharing } from '@/lib/seo';
import { getSiteUrl } from '@/lib/site-url';
import { routing } from '@/i18n/routing';
import { getCampaignConfig, isCampaignActive } from '@/lib/campaign';
import { getCatalogDiscountIndexForPricing } from '@/lib/catalog-discounts-server';
import WhatsAppButton from '@/components/WhatsAppButton';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: 'var(--color-surface)',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return withSocialSharing({
    title: {
      default: 'Dr. Şenol — The Honey Scientist',
      template: '%s · Dr. Şenol',
    },
    description:
      '1985\'ten beri Saitabat Köyü\'nden, laboratuvar analizli ham bal ve Superblend karışımları.',
    metadataBase: new URL(getSiteUrl()),
    openGraph: {
      type: 'website',
      locale: locale === 'en' ? 'en_US' : 'tr_TR',
      siteName: 'Dr. Şenol',
      images: defaultOgImages(),
    },
    icons: {
      icon: [
        { url: '/brand/drsenol-icon.svg', type: 'image/svg+xml' },
        { url: '/brand/drsenol-icon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/brand/drsenol-icon-16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: [{ url: '/brand/drsenol-icon.png' }],
    },
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // next-intl'in AsyncLocalStorage context'i — getHomeContent() içindeki
  // getLocale() de dahil, bu request'in geri kalanı bunu okur.
  setRequestLocale(locale);

  // Katalog etiketleri tema editöründen gelir; istek başına tek okuma (cache)
  const [{ productLabels }, messages, catalogPricingSnapshot] = await Promise.all([
    getHomeContent(),
    getMessages(),
    getCatalogDiscountIndexForPricing(),
  ]);
  const campaignEnd = getCampaignConfig().endsAt;

  return (
    <html
      lang={locale}
      data-brand="drsenol"
      data-scroll-behavior="smooth"
      data-campaign={isCampaignActive() ? '1' : undefined}
      className={appFontClassName}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var e=Date.parse(${JSON.stringify(campaignEnd)});if(Number.isFinite(e)&&Date.now()<=e)document.documentElement.dataset.campaign="1";})();`,
          }}
        />
        <NextIntlClientProvider messages={messages}>
          <Providers productLabels={productLabels} catalogPricingSnapshot={catalogPricingSnapshot}>
            {children}
          </Providers>
          <WhatsAppButton />
          <CookieConsent />
          <Analytics />
          <MetaPixel />
          <PresenceBeacon />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: toJsonLdScript([organizationLd(), websiteLd()]) }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
