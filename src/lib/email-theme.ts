// ═══════════════════════════════════════════════════════════════
// E-posta görsel teması — drsenol.shop vitrin token'ları (inline CSS)
// Kaynak: src/styles/tokens/tokens-brand-drsenol.css + globals.css @theme
// ═══════════════════════════════════════════════════════════════

import { SITE_EMAILS } from '@/lib/site-contact'

/** Vitrin ile birebir hizalı renk ve tipografi (e-posta istemcileri için web font yok). */
export const EMAIL_THEME = {
  bg: '#fdfbf6',
  card: '#ffffff',
  cardBorder: '#e8e0d4',
  cardFooterBg: '#f6eedc',
  primary: '#1c392d',
  primaryHover: '#243d30',
  onPrimary: '#ffffff',
  text: '#1c241f',
  textMuted: '#4a524c',
  textFaint: '#6d756f',
  accent: '#ab7340',
  accentDeep: '#92531d',
  accentMuted: '#c49a6a',
  outline: '#e8e0d4',
  success: '#2d5a3d',
  radiusPx: '8',
  maxWidth: '600',
  fontDisplay: "Georgia, 'Times New Roman', 'Source Serif 4', serif",
  fontUi: "'DM Sans', Arial, Helvetica, sans-serif",
  fontMono: "'JetBrains Mono', Menlo, Consolas, monospace",
  siteHost: 'drsenol.shop',
  contactEmail: SITE_EMAILS.hello,
  ordersEmail: SITE_EMAILS.siparis,
} as const

export function escapeEmailHtml(s: string | null | undefined): string {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function emailPreheader(text: string): string {
  return `<div style="display:none; max-height:0; overflow:hidden; visibility:hidden; mso-hide:all; font-size:1px; line-height:1px;">${escapeEmailHtml(text)}</div>`
}

/** Üst marka şeridi — forest yeşil, vitrin duyuru çubuğu + header hissi */
export function emailBrandHeaderHtml(): string {
  const t = EMAIL_THEME
  return `
        <tr>
          <td style="padding:28px 40px 24px; background-color:${t.primary}; border-radius:${t.radiusPx}px ${t.radiusPx}px 0 0;">
            <p style="margin:0 0 4px; font-family:${t.fontUi}; font-size:11px; font-weight:600; letter-spacing:0.14em; text-transform:uppercase; color:${t.accentMuted};">
              <span lang="en">Dr. Şenol</span>
            </p>
            <p style="margin:0; font-family:${t.fontDisplay}; font-size:26px; font-weight:500; line-height:1.15; color:${t.bg}; letter-spacing:-0.02em;">
              Dr. Şenol
            </p>
            <p style="margin:10px 0 0; font-family:${t.fontUi}; font-size:11px; letter-spacing:0.06em; color:rgba(253,251,246,0.75);">
              <a href="https://${t.siteHost}" style="color:${t.bg}; text-decoration:none;">${t.siteHost}</a>
            </p>
          </td>
        </tr>`
}

export function emailFooterHtml(opts?: { noteHtml?: string }): string {
  const t = EMAIL_THEME
  const note = opts?.noteHtml?.trim()
    ? opts.noteHtml
    : `Sorularınız için <a href="mailto:${t.contactEmail}" style="color:${t.accentDeep}; text-decoration:none;">${t.contactEmail}</a> · <a href="https://${t.siteHost}" style="color:${t.accentDeep}; text-decoration:none;">${t.siteHost}</a>`
  return `
        <tr>
          <td style="padding:22px 40px 28px; border-top:1px solid ${t.outline}; background-color:${t.cardFooterBg}; border-radius:0 0 ${t.radiusPx}px ${t.radiusPx}px;">
            ${note ? `<p style="margin:0 0 10px; font-family:${t.fontUi}; font-size:13px; line-height:1.65; color:${t.textMuted};">${note}</p>` : ''}
            <p style="margin:0; font-family:${t.fontUi}; font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:${t.textFaint};">
              Derekızık · Kestel · Bursa
            </p>
          </td>
        </tr>`
}

export interface EmailShellOptions {
  title: string
  preheader?: string
  /** Kart gövdesi (header altı, footer üstü) */
  bodyHtml: string
  footerNoteHtml?: string
  /** Auth şablonları gibi ortalanmış gövde */
  centered?: boolean
}

export function emailShell(opts: EmailShellOptions): string {
  const t = EMAIL_THEME
  const align = opts.centered ? 'center' : 'left'
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeEmailHtml(opts.title)}</title>
</head>
<body style="margin:0; padding:0; background-color:${t.bg}; font-family:${t.fontDisplay}; color:${t.text}; -webkit-text-size-adjust:100%;">
${opts.preheader ? emailPreheader(opts.preheader) : ''}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:${t.bg};">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${t.maxWidth}" style="max-width:${t.maxWidth}px; width:100%; background-color:${t.card}; border:1px solid ${t.cardBorder}; border-radius:${t.radiusPx}px;">
        ${emailBrandHeaderHtml()}
        <tr>
          <td style="padding:36px 40px 8px; text-align:${align};">
            ${opts.bodyHtml}
          </td>
        </tr>
        ${emailFooterHtml({ noteHtml: opts.footerNoteHtml })}
      </table>
      <p style="margin:14px 0 0; font-family:${t.fontUi}; font-size:10px; letter-spacing:0.14em; text-transform:uppercase; color:${t.textFaint};">
        <a href="https://${t.siteHost}" style="color:${t.textFaint}; text-decoration:none;">${t.siteHost.toUpperCase()}</a>
      </p>
    </td>
  </tr>
</table>
</body>
</html>`
}

export function emailEyebrow(label: string): string {
  const t = EMAIL_THEME
  return `<p style="margin:0 0 10px; font-family:${t.fontUi}; font-size:10px; font-weight:600; letter-spacing:0.2em; text-transform:uppercase; color:${t.accent};">${escapeEmailHtml(label)}</p>`
}

export function emailTitle(text: string): string {
  const t = EMAIL_THEME
  return `<h1 style="margin:0 0 18px; font-family:${t.fontDisplay}; font-size:26px; font-weight:500; line-height:1.22; color:${t.text}; letter-spacing:-0.02em;">${escapeEmailHtml(text)}</h1>`
}

export function emailIntro(text: string): string {
  const t = EMAIL_THEME
  return `<p style="margin:0 0 24px; font-family:${t.fontUi}; font-size:15px; line-height:1.65; color:${t.textMuted};">${escapeEmailHtml(text)}</p>`
}

/** Metin içinde güvenli HTML (ör. greeting adı) */
export function emailIntroHtml(html: string): string {
  const t = EMAIL_THEME
  return `<p style="margin:0 0 24px; font-family:${t.fontUi}; font-size:15px; line-height:1.65; color:${t.textMuted};">${html}</p>`
}

export function emailCtaButton(label: string, url: string, centered = false): string {
  const t = EMAIL_THEME
  const tableAlign = centered ? 'margin:0 auto;' : 'margin:28px 0 0;'
  return `
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="${tableAlign}">
              <tr>
                <td align="center" style="background-color:${t.primary}; border-radius:4px;">
                  <a href="${escapeEmailHtml(url)}"
                     style="display:inline-block; padding:14px 28px; font-family:${t.fontUi}; font-size:12px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; color:${t.onPrimary}; text-decoration:none; min-height:44px; line-height:20px; border-radius:4px;">
                    ${escapeEmailHtml(label)} &nbsp;&rarr;
                  </a>
                </td>
              </tr>
            </table>`
}

export function emailLinkFallback(confirmationUrlPlaceholder: string): string {
  const t = EMAIL_THEME
  return `
          <p style="margin:28px 0 0; font-family:${t.fontUi}; font-size:12px; line-height:1.6; color:${t.textMuted};">
            Buton çalışmıyorsa aşağıdaki linki tarayıcınıza kopyalayın:
          </p>
          <p style="margin:8px 0 0; font-family:${t.fontMono}; font-size:11px; word-break:break-all; line-height:1.5;">
            <a href="${confirmationUrlPlaceholder}" style="color:${t.accentDeep}; text-decoration:underline;">${confirmationUrlPlaceholder}</a>
          </p>`
}

export function emailInfoBox(contentHtml: string, accentBorder = true): string {
  const t = EMAIL_THEME
  const borderLeft = accentBorder ? `border-left:3px solid ${t.accent};` : ''
  return `<div style="margin:0 0 20px; padding:16px 20px; background-color:${t.cardFooterBg}; border:1px solid ${t.outline}; ${borderLeft} border-radius:4px;">
    ${contentHtml}
  </div>`
}

export function emailMutedNote(text: string): string {
  const t = EMAIL_THEME
  return `<p style="margin:0 0 24px; font-family:${t.fontUi}; font-size:13px; line-height:1.6; color:${t.textFaint};">${text}</p>`
}

/** Sipariş / transactional alt bilgi */
export function emailTransactionalFooterNote(): string {
  const t = EMAIL_THEME
  return `Bu e-posta sipariş kayıtlarınıza ulaşmanız için gönderildi.
              <br>
              Sipariş: <a href="mailto:${t.ordersEmail}" style="color:${t.accentDeep}; text-decoration:none;">${t.ordersEmail}</a>
              · Genel: <a href="mailto:${t.contactEmail}" style="color:${t.accentDeep}; text-decoration:none;">${t.contactEmail}</a>`
}