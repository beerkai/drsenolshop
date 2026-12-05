// OpenNext → Cloudflare Workers.
// R2 incremental cache: anasayfa / ürün / blog ISR'si istek başına yeniden
// üretilmez. R2'nin ücretsiz kotası Workers Paid planından ayrıdır.
// Görseller next/image optimizer'ına gitmez (build:cf unoptimized).

import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache'

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  // Soğuk başlangıçta rota ön-yüklemesi CPU yer.
  routePreloadingBehavior: 'none',
  enableCacheInterception: true,
})
