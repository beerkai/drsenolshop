// ═══════════════════════════════════════════════════════════════
// Statik sayfa metin bileşenleri — brand-ui (DM Sans + Source Serif H2)
// ═══════════════════════════════════════════════════════════════

import type { ReactNode } from 'react'

export function P({ children }: { children: ReactNode }) {
  return (
    <p className="mb-space-md font-body-lg text-body-lg leading-relaxed text-on-surface-variant">
      {children}
    </p>
  )
}

export function H2({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-space-sm mt-space-xl font-headline-md text-headline-md font-medium tracking-[-0.02em] text-on-surface">
      {children}
    </h2>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="static-eyebrow mb-space-sm mt-space-lg font-nav-caps text-nav-caps uppercase tracking-[0.2em]">
      {children}
    </p>
  )
}

export function Quote({ children }: { children: ReactNode }) {
  return (
    <blockquote className="static-quote my-space-lg pl-space-md font-headline-md text-body-lg italic leading-relaxed text-on-surface">
      {children}
    </blockquote>
  )
}

export function List({ items }: { items: string[] }) {
  return (
    <ul className="my-space-md flex flex-col gap-space-sm">
      {items.map((item, i) => (
        <li key={i} className="flex gap-space-sm font-body-lg text-body-lg text-on-surface-variant">
          <span aria-hidden className="static-bullet mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function InfoBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="static-card my-space-lg p-space-lg">
      <p className="mb-space-sm font-headline-sm text-headline-sm font-medium text-on-surface">{title}</p>
      <div className="font-body-md text-body-md leading-relaxed text-on-surface-variant">{children}</div>
    </div>
  )
}

export function FAQItem({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="border-b border-hairline-light py-space-md">
      <p className="mb-space-xs font-headline-md text-headline-sm font-medium text-on-surface">{question}</p>
      <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">{answer}</p>
    </div>
  )
}