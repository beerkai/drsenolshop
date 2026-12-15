/** İç önizleme rotaları — Vercel production’da kapalı, preview ve local’de açık */
export function isDevRouteEnabled(): boolean {
  return process.env.VERCEL_ENV !== 'production'
}