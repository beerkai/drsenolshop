import type { ReactNode } from 'react'

type FreeShippingProgressProps = {
  /** 0–1 doluluk */
  progress: number
  /** Çubuk üstü metin (eşik altı) */
  message?: ReactNode
  /** Çubuk altı metin (örn. ücretsiz kargo kazanıldı) */
  captionBelow?: ReactNode
  className?: string
}

export default function FreeShippingProgress({
  progress,
  message,
  captionBelow,
  className = '',
}: FreeShippingProgressProps) {
  const pct = Math.min(100, Math.max(0, progress * 100))

  return (
    <div className={`bg-free-shipping-banner radius-brand-lg px-4 py-3 ${className}`}>
      {message ? (
        <p className="mb-2 font-body-md text-body-md text-on-surface">{message}</p>
      ) : null}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <div
          className="h-full rounded-full bg-progress-fill transition-[width] duration-[var(--brand-duration-slow)]"
          style={{ width: `${pct}%` }}
        />
      </div>
      {captionBelow ? (
        <p className="mt-2 font-body-md text-body-md text-on-surface">{captionBelow}</p>
      ) : null}
    </div>
  )
}