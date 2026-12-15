import type { Config } from 'tailwindcss'

/**
 * Editorial Minimal (Stitch) — Tailwind v4
 *
 * Renk, tipografi ve spacing kaynağı: `src/app/globals.css` içindeki `@theme`.
 * Bu dosya content taraması ve IDE/tip uyumu için tutulur; token değerleri CSS'te.
 *
 * Referans: design/stitch-export/.../saitabat_minimal_luxury/DESIGN.md
 */
const config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        // Stitch: masaüstü düzen 1024px+
        lg: '64rem',
        md: '48rem',
      },
      maxWidth: {
        editorial: '90rem', // 1440px
        brand: 'var(--brand-container-max)',
      },
      spacing: {
        'brand-1': 'var(--brand-space-1)',
        'brand-2': 'var(--brand-space-2)',
        'brand-4': 'var(--brand-space-4)',
        'brand-6': 'var(--brand-space-6)',
        'brand-8': 'var(--brand-space-8)',
      },
      borderRadius: {
        'brand-lg': 'var(--brand-radius-xl)',
        'brand-pill': 'var(--brand-radius-pill)',
      },
    },
  },
} satisfies Config

export default config
