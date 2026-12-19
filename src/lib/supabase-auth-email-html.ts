// ═══════════════════════════════════════════════════════════════
// Supabase Auth e-posta HTML — tek kaynak (Dashboard + admin galeri)
// supabase/email-templates/*.html dosyaları scripts/sync-supabase-email-templates.ts ile üretilir.
// ═══════════════════════════════════════════════════════════════

import {
  EMAIL_THEME,
  emailCtaButton,
  emailEyebrow,
  emailIntro,
  emailLinkFallback,
  emailMutedNote,
  emailShell,
  emailTitle,
} from '@/lib/email-theme'

export type SupabaseAuthEmailFile =
  | 'confirm-signup.html'
  | 'magic-link.html'
  | 'reset-password.html'
  | 'change-email.html'
  | 'invite-user.html'

const CONFIRMATION_URL = '{{ .ConfirmationURL }}'

function authBody(inner: string): string {
  return inner
}

/** Confirm signup */
export function buildConfirmSignupAuthEmailHtml(): string {
  return emailShell({
    title: 'Hesap Onayı',
    centered: true,
    bodyHtml: authBody(`
            ${emailEyebrow('Hesap Onayı')}
            ${emailTitle('Hoş geldiniz.')}
            ${emailIntro('Dr. Şenol hesabınızı oluşturduğunuz için teşekkür ederiz. Hesabınızı aktive etmek ve siparişlerinize başlamak için aşağıdaki butona tıklayın.')}
            ${emailMutedNote('Bu link <strong>24 saat</strong> geçerlidir.')}
            ${emailCtaButton('Hesabımı Onayla', CONFIRMATION_URL, true)}
            ${emailLinkFallback(CONFIRMATION_URL)}
    `),
    footerNoteHtml: `Bu e-postayı beklemiyorsanız güvenle silebilirsiniz; hesabınız onaylanmadan aktif olmaz.`,
  })
}

/** Magic link */
export function buildMagicLinkAuthEmailHtml(): string {
  return emailShell({
    title: 'Giriş Linki',
    centered: true,
    bodyHtml: authBody(`
            ${emailEyebrow('Giriş Linki')}
            ${emailTitle('Tek tıkla giriş yapın.')}
            ${emailIntro('Dr. Şenol hesabınıza şifresiz giriş yapmak için aşağıdaki butona tıklayın.')}
            ${emailMutedNote('Bu link <strong>1 saat</strong> geçerlidir ve yalnızca bir kez kullanılabilir.')}
            ${emailCtaButton('Giriş Yap', CONFIRMATION_URL, true)}
            ${emailLinkFallback(CONFIRMATION_URL)}
    `),
    footerNoteHtml: `Bu giriş isteğini siz yapmadıysanız bu e-postayı güvenle silebilirsiniz.`,
  })
}

/** Reset password */
export function buildResetPasswordAuthEmailHtml(): string {
  const contact = EMAIL_THEME.contactEmail
  return emailShell({
    title: 'Şifre Sıfırlama',
    centered: true,
    bodyHtml: authBody(`
            ${emailEyebrow('Şifre Sıfırlama')}
            ${emailTitle('Şifrenizi yenileyin.')}
            ${emailIntro('Dr. Şenol hesabınız için şifre sıfırlama isteği aldık. Yeni şifrenizi belirlemek için aşağıdaki butona tıklayın.')}
            ${emailMutedNote('Bu link <strong>1 saat</strong> geçerlidir. İsteği siz yapmadıysanız bu e-postayı yok sayın — şifreniz değişmez.')}
            ${emailCtaButton('Şifremi Yenile', CONFIRMATION_URL, true)}
            ${emailLinkFallback(CONFIRMATION_URL)}
    `),
    footerNoteHtml: `Şifre sıfırlama isteği siz tarafından yapılmadıysa <a href="mailto:${contact}" style="color:${EMAIL_THEME.accentDeep}; text-decoration:none;">${contact}</a> adresinden bize ulaşın.`,
  })
}

/** Change email — NewEmail Supabase değişkeni korunur (dashboard önizleme için örnek yok) */
export function buildChangeEmailAuthEmailHtml(): string {
  const contact = EMAIL_THEME.contactEmail
  return emailShell({
    title: 'E-posta Değişikliği',
    centered: true,
    bodyHtml: authBody(`
            ${emailEyebrow('E-posta Onayı')}
            ${emailTitle('Yeni adresinizi onaylayın.')}
            ${emailIntro('Hesabınızın e-posta adresini değiştirmek istediniz. Yeni adresinizi ({{ .NewEmail }}) doğrulamak için aşağıdaki butona tıklayın.')}
            ${emailMutedNote('Onaylamadığınız sürece mevcut adresiniz ({{ .Email }}) kullanılmaya devam eder.')}
            ${emailCtaButton('Yeni Adresi Onayla', CONFIRMATION_URL, true)}
            ${emailLinkFallback(CONFIRMATION_URL)}
    `),
    footerNoteHtml: `Bu değişikliği siz yapmadıysanız <a href="mailto:${contact}" style="color:${EMAIL_THEME.accentDeep}; text-decoration:none;">${contact}</a> adresinden bize ulaşın.`,
  })
}

/** Invite user */
export function buildInviteUserAuthEmailHtml(): string {
  return emailShell({
    title: 'Hesap Daveti',
    centered: true,
    bodyHtml: authBody(`
            ${emailEyebrow('Davet')}
            ${emailTitle('Davetli oldunuz.')}
            ${emailIntro('Dr. Şenol hesabınız oluşturuldu. Aşağıdaki linke tıklayarak şifrenizi belirleyin ve hesabınıza erişin.')}
            ${emailMutedNote('Bu link <strong>7 gün</strong> geçerlidir.')}
            ${emailCtaButton('Hesabımı Aktive Et', CONFIRMATION_URL, true)}
            ${emailLinkFallback(CONFIRMATION_URL)}
    `),
  })
}

const BUILDERS: Record<SupabaseAuthEmailFile, () => string> = {
  'confirm-signup.html': buildConfirmSignupAuthEmailHtml,
  'magic-link.html': buildMagicLinkAuthEmailHtml,
  'reset-password.html': buildResetPasswordAuthEmailHtml,
  'change-email.html': buildChangeEmailAuthEmailHtml,
  'invite-user.html': buildInviteUserAuthEmailHtml,
}

export function getSupabaseAuthEmailHtml(fileName: SupabaseAuthEmailFile): string {
  const fn = BUILDERS[fileName]
  if (!fn) throw new Error(`Bilinmeyen auth template: ${fileName}`)
  return fn()
}

export function listSupabaseAuthEmailFiles(): SupabaseAuthEmailFile[] {
  return Object.keys(BUILDERS) as SupabaseAuthEmailFile[]
}

/** Prod önizleme yedeği — dosya sistemi erişilemezse (ör. Vercel trace) */
export const AUTH_EMAIL_HTML: Record<string, string> = Object.fromEntries(
  listSupabaseAuthEmailFiles().map((file) => [file, getSupabaseAuthEmailHtml(file)]),
)
