'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { subscribeToast, type Toast, type ToastTone } from './toast'

const MAX_TOASTS = 3
const EXIT_MS = 220

type ToastView = Toast & { exiting?: boolean }

function ToneIcon({ tone }: { tone: ToastTone }) {
  const cls = `pn-toast-capsule__icon pn-toast-capsule__icon--${tone}`
  const size = 14
  if (tone === 'success') {
    return (
      <span className={cls} aria-hidden>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M3.5 8.2 6.4 11 12.5 5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    )
  }
  if (tone === 'error') {
    return (
      <span className={cls} aria-hidden>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </span>
    )
  }
  if (tone === 'warning') {
    return (
      <span className={cls} aria-hidden>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M8 4.5v4.25M8 11.25h.01"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M7.2 3.2h1.6c.5 0 .8.3 1 .7l3.1 5.4c.2.4 0 1-.5 1H3.6c-.5 0-.7-.6-.5-1l3.1-5.4c.2-.4.5-.7 1-.7z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    )
  }
  return (
    <span className={cls} aria-hidden>
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.25" />
        <path d="M8 7.1V11" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="5.15" r="0.9" fill="currentColor" />
      </svg>
    </span>
  )
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastView[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const finalizeRemove = useCallback((id: string) => {
    const t = timersRef.current.get(id)
    if (t) {
      clearTimeout(t)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const dismiss = useCallback(
    (id: string) => {
      setToasts((prev) => prev.map((x) => (x.id === id ? { ...x, exiting: true } : x)))
      const existing = timersRef.current.get(id)
      if (existing) clearTimeout(existing)
      const exitTimer = setTimeout(() => finalizeRemove(id), EXIT_MS)
      timersRef.current.set(id, exitTimer)
    },
    [finalizeRemove],
  )

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t))
      timersRef.current.clear()
    }
  }, [])

  useEffect(() => {
    return subscribeToast((t) => {
      setToasts((prev) => {
        const next = [...prev.filter((x) => !x.exiting), t]
        while (next.length > MAX_TOASTS) {
          const removed = next.shift()
          if (removed) {
            const timer = timersRef.current.get(removed.id)
            if (timer) {
              clearTimeout(timer)
              timersRef.current.delete(removed.id)
            }
          }
        }
        return next
      })

      const auto = setTimeout(() => dismiss(t.id), t.duration)
      timersRef.current.set(t.id, auto)
    })
  }, [dismiss])

  if (toasts.length === 0) return null

  return (
    <div className="pn-toaster" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={['pn-toast-capsule', t.exiting ? 'pn-toast-capsule--exit' : ''].filter(Boolean).join(' ')}
        >
          <ToneIcon tone={t.tone} />
          <div className="pn-toast-capsule__body">
            {t.title ? <p className="pn-toast-capsule__title">{t.title}</p> : null}
            <p className="pn-toast-capsule__message">{t.message}</p>
          </div>
          <div className="pn-toast-capsule__actions">
            {t.actionLabel && t.onAction ? (
              <button
                type="button"
                className="pn-toast-capsule__action"
                onClick={() => {
                  t.onAction?.()
                  dismiss(t.id)
                }}
              >
                {t.actionLabel}
              </button>
            ) : null}
            <button
              type="button"
              className="pn-toast-capsule__dismiss"
              onClick={() => dismiss(t.id)}
              aria-label="Bildirimi kapat"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}