import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { Link, redirect } from '@/i18n/navigation'
import AuthShell from '@/components/auth/AuthShell'
import RegisterForm from './RegisterForm'
import { getCurrentCustomer } from '@/lib/customer-auth'

export const metadata: Metadata = {
  title: 'Hesap Oluştur',
  description: 'Dr. Şenol hesabınızı oluşturun.',
  robots: { index: false, follow: false },
}

type SP = Promise<{ next?: string }>

export default async function KayitPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const next = sp.next || '/hesabim'

  const me = await getCurrentCustomer()
  if (me) redirect({ href: next, locale: await getLocale() })

  return (
    <AuthShell
      eyebrow="Hesap · Kayıt"
      title={
        <>
          Bir <span className="static-title-accent">hesap oluşturun</span>
        </>
      }
      subtitle="Siparişlerinizi takip edin, favorilerinizi kaydedin."
    >
      <RegisterForm next={next} />

      <div className="static-meta mt-space-lg border-t border-hairline-light pt-space-lg text-center">
        <span className="text-on-surface-variant">Zaten hesabınız var mı? </span>
        <Link
          href={`/giris${next !== '/hesabim' ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="static-btn-ghost no-underline"
        >
          Giriş yap →
        </Link>
      </div>
    </AuthShell>
  )
}