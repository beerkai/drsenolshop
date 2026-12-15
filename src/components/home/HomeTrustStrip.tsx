import { Link } from '@/i18n/navigation'
import type { HomeBrandCopy } from '@/lib/home-brand-copy'

type Props = {
  copy: HomeBrandCopy['trust']
}

function MountainIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 18 10 5l5 8 2-3 6 8H2Zm5-8 3 2 3-2" />
    </svg>
  )
}

function HiveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 18q4-4 10-4h7M4 19C0 3 18 8 21 3c2 16-10 17-17 16ZM3 21l13-10" />
    </svg>
  )
}

function FlaskIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 3h8M10 3v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 12h17m-6-6 6 6-6 6" />
    </svg>
  )
}

export default function HomeTrustStrip({ copy }: Props) {
  return (
    <section className="home-proof" aria-label={copy.saitabat}>
      <div className="home-proof__row">
        <Link href="/saitabat-koyu">
          <MountainIcon />
          {copy.saitabat}
        </Link>
        <Link href="/hikaye">
          <HiveIcon />
          {copy.since}
        </Link>
        <Link href="/analizler">
          <FlaskIcon />
          {copy.analysis}
          <ArrowIcon />
        </Link>
      </div>
    </section>
  )
}
