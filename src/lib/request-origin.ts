// ═══════════════════════════════════════════════════════════════
// Tarayıcıdan gelen yazma isteği aynı siteden mi? (Origin / Referer)
// ═══════════════════════════════════════════════════════════════

export function isSameOriginRequest(request: Request): boolean {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!host) return false
  const source = request.headers.get('origin') ?? request.headers.get('referer')
  if (!source) return false
  try {
    return new URL(source).host.toLowerCase() === host.split(',')[0]!.trim().toLowerCase()
  } catch {
    return false
  }
}

/** Gerçek istemci IP'si (Cloudflare → Vercel → proxy sırası). Biçim dışıysa null. */
export function clientIpFromHeaders(headers: Headers): string | null {
  const candidates = [
    headers.get('cf-connecting-ip'),
    headers.get('x-real-ip'),
    headers.get('x-forwarded-for')?.split(',')[0],
  ]
  for (const raw of candidates) {
    const ip = raw?.trim()
    if (!ip) continue
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) || (/^[0-9a-f:]+$/i.test(ip) && ip.includes(':'))) return ip
  }
  return null
}
