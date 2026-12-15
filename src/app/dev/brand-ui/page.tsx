import { notFound } from 'next/navigation'
import BrandShowcase from '@/components/brand-ui/BrandShowcase'
import { isDevRouteEnabled } from '@/lib/dev-routes'

export default function BrandUiPreviewPage() {
  if (!isDevRouteEnabled()) notFound()
  return (
    <main>
      <div className="border-b border-[var(--brand-color-outline)] bg-surface-container-low px-4 py-6 text-center">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Brand UI foundation</h1>
        <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
          İki marka aynı bileşen seti — yalnızca <span lang="en">data-brand</span> token katmanı değişir.
        </p>
      </div>
      <BrandShowcase brand="drsenol" title="Dr. Şenol" />
      <BrandShowcase brand="goldylium" title="Goldylium" />
    </main>
  )
}