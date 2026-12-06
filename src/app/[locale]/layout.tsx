import type { Metadata, Viewport } from 'next';
import { Inter, Cormorant_Garamond, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import '../globals.css';
import { Providers } from '../providers';
import { getHomeContent } from '@/lib/cms/home-content';
import CookieConsent from '@/components/editorial/EditorialCookieConsent';
import Analytics from '@/components/Analytics';
import PresenceBeacon from '@/components/PresenceBeacon';
import { organizationLd, websiteLd, toJsonLdScript } from '@/lib/jsonld';
import { getSiteUrl } from '@/lib/site-url';
import { routing } from '@/i18n/routing';
import { getCampaignConfig, isCampaignActive } from '@/lib/campaign';
import WhatsAppButton from '@/components/WhatsAppButton';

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
  weight: ['300', '400', '500', '600'],
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['300', '400', '500'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500'],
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
  return {
    title: {
      default: 'Dr. Şenol — The Honey Scientist',
      template: '%s · Dr. Şenol',
    },
    description:
      '1985\'ten beri Saitabat Köyü\'nden, laboratuvar analizli ham bal, Superblend karışımları ve Goldylium. Kovandan kavanoza, bilimle.',
    metadataBase: new URL(getSiteUrl()),
    openGraph: {
      type: 'website',
      locale: locale === 'en' ? 'en_US' : 'tr_TR',
      siteName: 'Dr. Şenol',
      images: [
        {
          url: '/design-preview/stitch-01.jpg',
          alt: 'Amber cam kavanozda ham bal; doğal taş zemin, sinematik sabah ışığı.',
        },
      ],
    },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    },
  };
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

  return (
    <html
      lang={locale}
      data-campaign={isCampaignActive() ? '1' : undefined}
      className={`${inter.variable} ${cormorant.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var e=Date.parse(${JSON.stringify(campaignEnd)});if(Number.isFinite(e)&&Date.now()<=e)document.documentElement.dataset.campaign="1";})();`,
          }}
        />
        <NextIntlClientProvider messages={messages}>
          <Providers productLabels={productLabels}>{children}</Providers>
          <WhatsAppButton />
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
