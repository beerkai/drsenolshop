import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'

/** Paragraf içi [[etiket|/yol]] link sözdizimi */
const LINK_RE = /\[\[([^|\]]+)\|([^\]]+)\]\]/g

export function BlogParagraph({ text }: { text: string }) {
  const nodes: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of text.matchAll(LINK_RE)) {
    const idx = match.index ?? 0
    if (idx > last) nodes.push(text.slice(last, idx))
    nodes.push(
      <Link
        key={key++}
        href={match[2]}
        style={{ color: 'var(--color-honey-amber-text)', textDecoration: 'underline' }}
      >
        {match[1]}
      </Link>
    )
    last = idx + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return <>{nodes}</>
}