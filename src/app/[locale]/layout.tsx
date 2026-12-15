import type { Metadata, Viewport } from 'next';
import { Inter, DM_Sans, JetBrains_Mono, Source_Serif_4 } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import '../globals.css';
import '@/components/goldylium/goldylium-chrome.css';
import '@/components/goldylium/goldylium-type.css';
import { Providers } from '../providers';
import { getHomeContent } from '@/lib/cms/home-content';
import CookieConsent from '@/components/editorial/EditorialCookieConsent';
import Analytics from '@/components/Analytics';
import PresenceBeacon from '@/components/PresenceBeacon';
import { organizationLd, websiteLd, toJsonLdScript } from '@/lib/jsonld';
import { defaultOgImages, withSocialSharing } from '@/lib/seo';
import { getSiteUrl } from '@/lib/site-url';
import { routing } from '@/i18n/routing';
import { getCampaignConfig, isCampaignActive } from '@/lib/campaign';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getBrand } from '@/lib/brand';
import { isGoldyliumStorefront } from '@/lib/brand/storefront';
import { goldyliumDisplay, goldyliumSans } from '@/lib/fonts/goldylium-fonts';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: 'var(--color-surface)',
};

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['300', '400', '500'],
});

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500'],
  preload: false,
});

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-source-serif-4',
  display: 'swap',
  weight: ['400', '600'],
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const ogLocale = locale === 'en' ? 'en_US' : 'tr_TR';
  const icons = {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  };

  if (isGoldyliumStorefront()) {
    return withSocialSharing({
      title: {
        default: 'Goldylium — Parfüm seçkisi',
        template: '%s · Goldylium',
      },
      description: 'Goldylium parfüm koleksiyonu — kadın, erkek ve unisex kokular.',
      metadataBase: new URL(getSiteUrl()),
      openGraph: {
        type: 'website',
        locale: ogLocale,
        siteName: 'Goldylium',
        images: defaultOgImages(),
      },
      icons,
    });
  }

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
      locale: ogLocale,
      siteName: 'Dr. Şenol',
      images: defaultOgImages(),
    },
    icons,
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
  const [{ productLabels }, messages] = await Promise.all([getHomeContent(), getMessages()]);
  const campaignEnd = getCampaignConfig().endsAt;
  const brand = getBrand();
  const fontVariables = [
    inter.variable,
    dmSans.variable,
    jetbrainsMono.variable,
    sourceSerif4.variable,
    ...(brand === 'goldylium' ? [goldyliumDisplay.variable, goldyliumSans.variable] : []),
  ].join(' ');

  return (
    <html
      lang={locale}
      data-brand={brand}
      data-campaign={isCampaignActive() ? '1' : undefined}
      className={fontVariables}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var e=Date.parse(${JSON.stringify(campaignEnd)});if(Number.isFinite(e)&&Date.now()<=e)document.documentElement.dataset.campaign="1";})();`,
          }}
        />
        <NextIntlClientProvider messages={messages}>
          <Providers productLabels={productLabels}>{children}</Providers>
          {isGoldyliumStorefront() ? null : <WhatsAppButton />}
          <CookieConsent />
          <Analytics />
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
