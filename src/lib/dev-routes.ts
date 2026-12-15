/** İç önizleme rotaları — canlı deploy’da kapalı (PayTR `isLiveDeploy` ile hizalı + CF fallback) */
export function isDevRouteEnabled(): boolean {
  if (process.env.VERCEL_ENV === 'production') return false
  if (process.env.CLOUDFLARE_ENV?.trim() === 'production') return false

  const hasVercelEnv = Boolean(process.env.VERCEL_ENV?.trim())
  const hasCloudflareEnv = Boolean(process.env.CLOUDFLARE_ENV?.trim())
  if (process.env.NODE_ENV === 'production' && !hasVercelEnv && !hasCloudflareEnv) {
    return false
  }

  return true
}