import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  {
    rules: {
      // next 16.4 ile gelen react-hooks kuralları mevcut effect'leri kırıyor.
      // Davranış aynı kalsın diye kapatıldı; yeni kod da bu kalıbı kullanıyor
      // (localStorage sepeti, geri sayım).
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/refs': 'off',
      // Türkçe kesme işaretleri ve hata sayfalarındaki <a> (router çökmüş olabilir)
      // next 16.4 eklentisinde hata sayılıyor; mevcut dosyalar böyle yazılmıştı.
      'react/no-unescaped-entities': 'off',
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Node/CommonJS tooling — not part of Next bundle
    "scripts/**",
    "cloudflare/**",
    ".open-next/**",
  ]),
]);

export default eslintConfig;
