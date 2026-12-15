import Link from 'next/link'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { Providers } from '@/app/providers'
import GoldyliumChrome from './GoldyliumChrome'
import '@/app/globals.css'
import './goldylium-type.css'

export default async function GoldyliumRootNotFound() {
  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <Providers>
        <GoldyliumChrome>
          <main className="goldylium-static" style={{ textAlign: 'center', minHeight: '50vh' }}>
            <h1>Sayfa bulunamadı.</h1>
            <p>Aradığınız adres bu sitede yok.</p>
            <p style={{ marginTop: '1.5rem' }}>
              <Link
                href="/"
                style={{
                  display: 'inline-block',
                  padding: '13px 24px',
                  border: '1px solid #0C2039',
                  color: '#0C2039',
                  textDecoration: 'none',
                  fontFamily: 'var(--font-goldylium-sans), Manrope, sans-serif',
                  fontSize: '13px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  fontWeight: 500,
                }}
              >
                Anasayfaya dön
              </Link>
            </p>
          </main>
        </GoldyliumChrome>
      </Providers>
    </NextIntlClientProvider>
  )
}
