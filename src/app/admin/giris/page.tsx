import type { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Admin Giriş',
  robots: { index: false, follow: false },
}

type SP = Promise<{ next?: string; error?: string }>

/** Yalnızca panel içi yollar. Açık yönlendirme ve API next'i elenir. */
function safeAdminNext(raw: string | undefined): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/admin'
  if (raw.includes('://') || raw.includes('\\')) return '/admin'
  if (raw === '/admin') return '/admin'
  if (raw.startsWith('/admin/') && !raw.startsWith('/admin/giris')) return raw
  return '/admin'
}

export default async function AdminGirisPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const next = safeAdminNext(sp.next)

  return (
    <div
      className="pn-grid-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <div
          className="pn-login-card"
          style={{
            backgroundColor: 'var(--ad-surface)',
            border: '1px solid var(--ad-line-faint)',
            padding: '10px 12px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '40px',
                height: '40px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(160deg, var(--ad-mark-from), var(--ad-mark-to))',
                color: 'var(--ad-mark-fg)',
                borderRadius: '8px',
                fontFamily: 'var(--font-display)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              DŞ
            </span>
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'var(--ad-fg)',
                  margin: 0,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
              >
                Dr. Şenol
              </p>
              <p style={{ fontSize: '12px', color: 'var(--ad-fg-muted)', margin: '2px 0 0' }}>
                Yönetim
              </p>
            </div>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '999px',
              backgroundColor: 'var(--ad-success-faint)',
              color: 'var(--ad-success)',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--ad-success)',
              }}
              aria-hidden
            />
            Hazır
          </span>
        </div>

        <div
          className="pn-login-card"
          style={{
            backgroundColor: 'var(--ad-surface)',
            border: '1px solid var(--ad-line-faint)',
            padding: '28px',
          }}
        >
          <div style={{ marginBottom: '28px' }}>
            <p
              className="pn-eyebrow"
              style={{ marginBottom: '8px', color: 'var(--ad-gold-deep)' }}
            >
              Oturum
            </p>
            <h1
              className="pn-display"
              style={{
                fontSize: '28px',
                color: 'var(--ad-fg)',
                margin: 0,
              }}
            >
              Panele giriş.
            </h1>
            <p
              style={{
                color: 'var(--ad-fg-muted)',
                fontSize: '13px',
                margin: '8px 0 0',
                lineHeight: 1.55,
              }}
            >
              Yetkili admin hesabıyla devam edin.
            </p>
          </div>

          {sp.error === 'yetki_yok' && (
            <div
              role="alert"
              style={{
                padding: '12px 14px',
                border: '1px solid var(--ad-danger)',
                backgroundColor: 'var(--ad-danger-faint)',
                color: 'var(--ad-danger)',
                fontSize: '13px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                borderRadius: '10px',
              }}
            >
              <span
                className="pn-mono"
                style={{ fontSize: '11px', letterSpacing: '0.1em', flexShrink: 0 }}
              >
                ✕
              </span>
              <span>Bu hesap admin yetkisine sahip değil.</span>
            </div>
          )}

          <LoginForm next={next} />
        </div>

        <div className="pn-login-foot">
          <span>Saitabat · Bursa</span>
          <span lang="en">lab.drsenol.shop</span>
        </div>
      </div>
    </div>
  )
}
