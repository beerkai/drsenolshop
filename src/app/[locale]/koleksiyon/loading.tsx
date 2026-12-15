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
      <div className="border-t border-hairline-light p-4">
        <SkeletonBox width="50%" height={11} />
      </div>
    </div>
  )
}

export default function KoleksiyonLoading() {
  return (
    <>
      <Header />
      <main className="brand-ui min-h-[70vh] bg-surface">
        <div className="px-margin mx-auto max-w-[1440px] pb-16 pt-12">
          <div className="mb-10">
            <SkeletonBox width={120} height={12} style={{ marginBottom: '14px' }} />
            <SkeletonBox width="60%" height={48} style={{ maxWidth: 480 }} />
            <SkeletonBox width="40%" height={16} style={{ marginTop: '14px', maxWidth: 320 }} />
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonBox key={i} width={90} height={36} style={{ borderRadius: '9999px' }} />
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}