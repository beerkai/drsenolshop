import { Droplets, FileText, Leaf, Mountain } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Container } from '@/components/brand-ui'
import type { HomeBrandCopy } from '@/lib/home-brand-copy'

type Props = {
  copy: HomeBrandCopy['trust']
}

export default function HomeTrustStrip({ copy }: Props) {
  const items = [
    { id: 'place', label: copy.saitabat, icon: <Mountain className="h-4 w-4" aria-hidden /> },
    { id: 'harvest', label: copy.harvest, icon: <Droplets className="h-4 w-4" aria-hidden /> },
    { id: 'raw', label: copy.raw, icon: <Leaf className="h-4 w-4" aria-hidden /> },
    {
      id: 'analysis',
      label: copy.analysis,
      icon: <FileText className="h-4 w-4" aria-hidden />,
      href: '/analizler' as const,
    },
  ]

  return (
    <section className="w-full border-y border-[var(--brand-color-outline)] bg-surface-container-low">
      <Container className="py-5">
        <ul className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          {items.map((item, index) => (
            <li
              key={item.id}
              className={`flex flex-1 items-center justify-center gap-2 px-2 text-center font-body-sm text-body-sm text-on-surface-variant ${
                index > 0 ? 'sm:border-l sm:border-[var(--brand-color-outline)]' : ''
              }`}
            >
              <span className="text-accent [&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
              {'href' in item && item.href ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-on-surface-variant underline decoration-[var(--brand-color-outline)] underline-offset-4 hover:text-on-surface"
                >
                  {item.label}
                  <span aria-hidden>↗</span>
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}