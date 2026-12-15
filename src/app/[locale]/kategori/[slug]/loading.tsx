import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SkeletonBox } from '@/components/SkeletonBox'

function LoadingCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline-light bg-surface-container-lowest">
      <SkeletonBox width="100%" height={320} style={{ borderRadius: 0 }} />
      <div className="p-5">
        <SkeletonBox width={80} height={10} style={{ marginBottom: '12px' }} />
        <SkeletonBox width="75%" height={22} style={{ marginBottom: '10px' }} />
        <SkeletonBox width="90%" height={14} style={{ marginBottom: '22px' }} />
        <SkeletonBox width={100} height={22} />
      </div>
    </div>
  )
}

export default function KategoriLoading() {
  return (
    <>
      <Header />
      <main className="brand-ui min-h-[70vh] bg-surface">
        <section className="px-margin mx-auto max-w-[1200px] pb-10 pt-[clamp(3rem,8vw,6rem)] text-center">
          <SkeletonBox width={140} height={11} style={{ margin: '0 auto 20px' }} />
          <SkeletonBox
            width={60}
            height={1}
            style={{ margin: '0 auto 32px', background: 'var(--color-hairline-light)' }}
          />
          <SkeletonBox width="60%" height={56} style={{ maxWidth: 520, margin: '0 auto 20px' }} />
          <SkeletonBox width="45%" height={16} style={{ maxWidth: 420, margin: '0 auto' }} />
        </section>

        <section className="px-margin mx-auto max-w-[1200px] pb-24">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}