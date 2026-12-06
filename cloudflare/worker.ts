// OpenNext üretilen worker'ın üstüne tek bir scheduled handler.
// Cloudflare cron, HTTP yolu çağırmaz; bu handler /api/cron/daily'yi
// worker içinden tetikler. Ağ turu yok, ek alt istek sayılmaz.

// @ts-expect-error .open-next derlemeden sonra oluşur
import openNextWorker, { BucketCachePurge, DOQueueHandler, DOShardedTagCache } from '../.open-next/worker.js'

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache }

interface CronEnv {
  CRON_SECRET?: string
  NEXT_PUBLIC_SITE_URL?: string
}

type WorkerHandler = {
  fetch: (request: Request, env: CronEnv, ctx: ExecutionContext) => Promise<Response> | Response
}

const worker = openNextWorker as WorkerHandler

export default {
  fetch(request: Request, env: CronEnv, ctx: ExecutionContext) {
    return worker.fetch(request, env, ctx)
  },
  scheduled(_event: ScheduledEvent, env: CronEnv, ctx: ExecutionContext) {
    const origin = (env.NEXT_PUBLIC_SITE_URL || 'https://drsenol.shop').replace(/\/$/, '')
    const headers = new Headers()
    const secret = env.CRON_SECRET?.trim()
    if (secret) headers.set('authorization', `Bearer ${secret}`)
    const request = new Request(`${origin}/api/cron/daily`, { headers })
    ctx.waitUntil(Promise.resolve(worker.fetch(request, env, ctx)))
  },
}
