import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import AuthShell from '@/components/auth/AuthShell'
import ResetForm from './ResetForm'

export const metadata: Metadata = {
  title: 'Şifremi Unuttum',
  description: 'Şifrenizi sıfırlamak için e-posta adresinizi girin.',
  robots: { index: false, follow: false },
}

export default function SifreUnuttumPage() {
  return (
    <AuthShell
      eyebrow="Hesap · Şifre"
      title={
        <>
          Şifrenizi mi <span className="static-title-accent">unuttunuz?</span>
        </>
      }
      subtitle="E-posta adresinizi girin, sıfırlama linkini gönderelim."
    >
      <ResetForm />

      <div className="static-meta mt-space-lg border-t border-hairline-light pt-space-lg text-center">
        <Link href="/giris" className="static-btn-ghost no-underline">
          ← Giriş sayfasına dön
        </Link>
      </div>
    </AuthShell>
  )
}