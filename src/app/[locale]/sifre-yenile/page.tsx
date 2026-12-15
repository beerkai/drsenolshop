import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'
import AuthShell from '@/components/auth/AuthShell'
import UpdatePasswordForm from './UpdatePasswordForm'
import { getCurrentCustomer } from '@/lib/customer-auth'

export const metadata: Metadata = {
  title: 'Şifre Yenile',
  description: 'Yeni şifrenizi belirleyin.',
  robots: { index: false, follow: false },
}

export default async function SifreYenilePage() {
  const me = await getCurrentCustomer()
  if (!me) {
    redirect({ href: '/sifre-unuttum', locale: await getLocale() })
    return null
  }

  return (
    <div className="brand-ui">
      <AuthShell
        eyebrow="Hesap · Yeni Şifre"
        title={
          <>
            Yeni şifrenizi <span className="font-light italic text-on-surface-variant">belirleyin</span>
          </>
        }
        subtitle={`${me.email} için yeni şifre.`}
      >
        <UpdatePasswordForm />
      </AuthShell>
    </div>
  )
}