'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'

export default function UpdatePasswordForm() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(null)

    if (password.length < 8) {
      setError('Şifre en az 8 karakter olmalı.')
      return
    }
    if (password !== confirm) {
      setError('Şifreler eşleşmiyor.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/customer/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setError(data.message ?? 'Bir hata oluştu.')
        setLoading(false)
        return
      }
      router.push('/hesabim')
      router.refresh()
    } catch {
      setError('Sunucuya bağlanılamadı.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-[18px]">
        <label className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant">
          Yeni şifre
        </label>
        <div className="relative">
          <input
            className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-3.5 py-3 pr-16 font-body-md text-body-md text-on-surface outline-none"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="En az 8 karakter"
            minLength={8}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            tabIndex={-1}
            className="auth-input-toggle absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1.5 font-nav-caps text-[10px] uppercase tracking-[0.12em] text-on-surface-variant"
          >
            {showPassword ? 'Gizle' : 'Göster'}
          </button>
        </div>
      </div>

      <div className="mb-[18px]">
        <label className="mb-2 block font-nav-caps text-nav-caps uppercase tracking-[0.14em] text-on-surface-variant">
          Şifreyi tekrar girin
        </label>
        <input
          className="auth-input w-full rounded-brand-lg border border-outline bg-surface-container-lowest px-3.5 py-3 font-body-md text-body-md text-on-surface outline-none"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
          minLength={8}
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-[18px] flex items-start gap-2.5 rounded-brand-lg border px-3.5 py-3 font-body-md text-body-md text-on-surface"
          style={{
            borderColor: 'var(--color-alert-soft)',
            backgroundColor: 'color-mix(in srgb, var(--color-alert-soft) 12%, var(--color-surface))',
          }}
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={loading || !password || !confirm}
        className="auth-submit inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-brand-pill bg-primary px-4 py-3.5 font-nav-caps text-nav-caps uppercase tracking-[0.18em] text-on-primary transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Kaydediliyor…' : 'Şifreyi güncelle'}
        {!loading ? <span aria-hidden>→</span> : null}
      </button>
    </form>
  )
}