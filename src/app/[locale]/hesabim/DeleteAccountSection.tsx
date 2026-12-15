'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'

const CONFIRM_TEXT = 'HESABIMI SİL'

export default function DeleteAccountSection() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function reset() {
    setPassword('')
    setConfirm('')
    setError(null)
    setLoading(false)
  }

  function close() {
    if (loading) return
    setOpen(false)
    reset()
  }

  async function handleDelete() {
    if (loading) return
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/customer/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, confirm }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Hesap silinemedi.')
        setLoading(false)
        return
      }
      router.push('/?account_deleted=1')
      router.refresh()
    } catch {
      setError('Sunucuya bağlanılamadı.')
      setLoading(false)
    }
  }

  const dangerBorder = 'color-mix(in srgb, var(--color-alert-soft) 45%, var(--color-outline))'
  const dangerBg = 'color-mix(in srgb, var(--color-alert-soft) 8%, var(--color-surface-container-low))'

  if (!open) {
    return (
      <div
        className="radius-brand-lg p-[clamp(20px,4vw,28px)]"
        style={{ border: `1px solid ${dangerBorder}`, backgroundColor: dangerBg }}
      >
        <h3 className="font-headline-md text-headline-md font-medium text-on-surface">
          Hesabımı sil
        </h3>
        <p className="mt-2 font-body-md text-body-md leading-relaxed text-on-surface-variant">
          Hesabınızı silmek geri alınamaz. Önceki siparişleriniz <strong>10 yıl boyunca</strong> yasal yükümlülük
          gereği saklanır ancak kişisel bilgileriniz <strong>anonimleştirilir</strong>. Bülten aboneliğiniz iptal
          edilir.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="auth-submit mt-[18px] inline-flex min-h-11 items-center rounded-brand-pill border px-[22px] py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] transition-colors"
          style={{
            borderColor: 'var(--color-alert-soft)',
            color: 'var(--color-alert-soft)',
            backgroundColor: 'transparent',
          }}
        >
          Hesabımı silme talebini başlat
        </button>
      </div>
    )
  }

  return (
    <div
      role="dialog"
      aria-labelledby="delete-account-title"
      className="radius-brand-lg p-[clamp(20px,4vw,28px)]"
      style={{ border: `1px solid ${dangerBorder}`, backgroundColor: dangerBg }}
    >
      <p
        className="mb-3 font-nav-caps text-nav-caps uppercase tracking-[0.2em]"
        style={{ color: 'var(--color-alert-soft)' }}
      >
        Son onay
      </p>
      <h3 id="delete-account-title" className="font-headline-md text-headline-md font-medium text-on-surface">
        Bu işlem geri alınamaz.
      </h3>
      <p className="mt-3 font-body-md text-body-md leading-relaxed text-on-surface-variant">
        Devam etmek için <strong className="text-on-surface">şifrenizi</strong> ve onay metnini girin.
      </p>

      <div className="mb-3.5 mt-5">
        <label className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant">
          Şifreniz
        </label>
        <input
          className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-3.5 py-3 font-body-md text-body-md text-on-surface outline-none"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div className="mb-3.5">
        <label className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant">
          Onay için{' '}
          <code className="rounded-brand-lg bg-surface-container-low px-1.5 py-0.5 font-body-sm text-body-sm text-on-surface">
            {CONFIRM_TEXT}
          </code>{' '}
          yazın
        </label>
        <input
          className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-3.5 py-3 font-body-md text-body-md text-on-surface outline-none"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder={CONFIRM_TEXT}
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-3.5 rounded-brand-lg border px-3 py-2.5 font-body-md text-body-md text-on-surface"
          style={{
            borderColor: 'var(--color-alert-soft)',
            backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 12%, var(--color-surface))',
          }}
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading || !password || confirm !== CONFIRM_TEXT}
          className="auth-submit inline-flex min-h-11 items-center rounded-brand-pill px-[22px] py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-on-primary transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: 'var(--color-alert-soft)', border: '1px solid var(--color-alert-soft)' }}
        >
          {loading ? 'Siliniyor…' : 'Evet, hesabımı sil'}
        </button>
        <button
          type="button"
          onClick={close}
          disabled={loading}
          className="inline-flex min-h-11 items-center rounded-brand-pill border border-outline bg-transparent px-[22px] py-3 font-nav-caps text-nav-caps uppercase tracking-[0.16em] text-on-surface-variant"
        >
          Vazgeç
        </button>
      </div>
    </div>
  )
}