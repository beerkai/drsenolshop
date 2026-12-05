// OpenNext → Cloudflare Workers (ücretsiz plan).
// KV incremental cache: anasayfa / ürün / blog ISR'si istek başına yeniden
// üretilmez. R2 hesapta açık değil; KV Workers ücretsiz planına dahil.
// memory-queue: süresi dolan sayfa WORKER_SELF_REFERENCE üzerinden arka planda yenilenir.
// Görseller next/image optimizer'ına gitmez (build:cf unoptimized).

import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import kvIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache'
import memoryQueue from '@opennextjs/cloudflare/overrides/queue/memory-queue'

const config = defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
  routePreloadingBehavior: 'none',
  enableCacheInterception: true,
})

// `npm run build` canlı DB'ye şema/fiyat yazan betikleri çalıştırır; CF derlemesi yalnız Next'i derler.
export default { ...config, buildCommand: 'npx next build' }