'use client'

import { ChevronDown, Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { AccordionItem } from './types'

type AccordionProps = {
  items: AccordionItem[]
  /** Tek seferde bir panel açık kalsın */
  exclusive?: boolean
  className?: string
}

export default function Accordion({ items, exclusive = true, className = '' }: AccordionProps) {
  const baseId = useId()
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
        return next
      }
      if (exclusive) next.clear()
      next.add(id)
      return next
    })
  }

  return (
    <div className={`divide-y divide-[var(--brand-color-outline)] border-y border-[var(--brand-color-outline)] ${className}`}>
      {items.map((item) => {
        const open = openIds.has(item.id)
        const panelId = `${baseId}-${item.id}`
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left font-headline-sm text-body-md font-medium text-on-surface"
            >
              {item.title}
              {open ? (
                <ChevronDown className="h-5 w-5 shrink-0 text-on-surface-variant" aria-hidden />
              ) : (
                <Plus className="h-5 w-5 shrink-0 text-on-surface-variant" strokeWidth={1.5} aria-hidden />
              )}
            </button>
            {open ? (
              <div
                id={panelId}
                className="pb-4 font-body-md text-body-md text-on-surface-variant"
              >
                {item.content}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}