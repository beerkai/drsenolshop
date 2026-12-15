import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { Link, redirect } from '@/i18n/navigation'
import AuthShell from '@/components/auth/AuthShell'
import LoginForm from './LoginForm'
import { getCurrentCustomer } from '@/lib/customer-auth'

export const metadata: Metadata = {
  title: 'Giriş',
  description: 'Hesabınıza giriş yapın.',
  robots: { index: false, follow: false },
}

type SP = Promise<{ next?: string; error?: string; registered?: string }>

export default async function GirisPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const next = sp.next || '/hesabim'

  const me = await getCurrentCustomer()
  if (me) redirect({ href: next, locale: await getLocale() })

  return (
    <AuthShell
      eyebrow="Hesap · Giriş"
      title={
        <>
          Tekrar <span className="static-title-accent">hoş geldiniz</span>
        </>
      }
      subtitle="E-posta ve şifrenizle hesabınıza erişin."
    >
      {sp.registered && <Notice tone="success">Hesabınız oluşturuldu. Şimdi giriş yapabilirsiniz.</Notice>}

      {sp.error === 'callback' && (
        <Notice tone="error">Giriş bağlantısı geçersiz veya süresi dolmuş.</Notice>
      )}
      {sp.error === 'session' && (
        <Notice tone="error">Oturum oluşturulamadı. Lütfen tekrar deneyin.</Notice>
      )}

      <LoginForm next={next} />

      <div className="static-meta mt-space-lg flex flex-wrap justify-between gap-space-sm border-t border-hairline-light pt-space-lg">
        <Link href="/sifre-unuttum" className="text-on-surface-variant no-underline hover:text-on-surface">
          Şifremi unuttum
        </Link>
        <Link
          href={`/kayit${next !== '/hesabim' ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="static-btn-ghost no-underline"
        >
          Hesap oluştur →
        </Link>
      </div>
    </AuthShell>
  )
}

function Notice({ tone, children }: { tone: 'success' | 'error'; children: React.ReactNode }) {
  const border = tone === 'success' ? 'var(--color-honey-amber-text)' : 'var(--color-error)'
  return (
    <div
      role="alert"
      className="mb-space-md border p-space-sm font-body-md text-body-md"
      style={{
        borderColor: border,
        backgroundColor: tone === 'success' ? 'var(--color-surface-container-low)' : 'rgba(209,123,106,0.08)',
        color: tone === 'success' ? 'var(--color-on-surface)' : 'var(--color-error)',
      }}
    >
      {children}
    </div>
  )
}