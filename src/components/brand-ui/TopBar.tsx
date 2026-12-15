import type { ReactNode } from 'react'

type TopBarProps = {
  children: ReactNode
  className?: string
}

export default function TopBar({ children, className = '' }: TopBarProps) {
  return (
    <div
      className={`bg-announcement px-[var(--brand-container-padding)] py-2 text-center font-body-sm text-[0.75rem] leading-snug ${className}`}
    >
      {children}
    </div>
  )
}