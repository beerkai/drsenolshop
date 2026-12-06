# Cloudflare Workers go-live notes (2026-12-06)

Deploy attempt: `drsenolshop` → workers.dev (KV cache, no R2 on account).

## Infra

- Incremental cache: KV `drsenolshop-opennext-cache` (`NEXT_INC_CACHE_KV`, id `fa7c8d45eee34fd6840fbc008f0dc03f`).
- `open-next.config.ts`: `buildCommand: 'npx next build'` (never `npm run build` — DB scripts).
- `WORKER_SELF_REFERENCE` → service `drsenolshop` for ISR revalidation (`memory-queue`).
- `npm run build:cf` sets `DISABLE_SENTRY=1` and `NEXT_IMAGE_UNOPTIMIZED=1`.

## CPU / caching

Storefront product, category, collection, checkout **shell** use `force-static` + `revalidate = 3600`. Catalog `?sort=` / `?stock=` applied client-side after paint. Checkout prefill/payment flags: `GET /api/checkout/bootstrap` (dynamic).

## Pricing

Campaign cap: `min(discount_price ?? price, round2(price × 0.85))`. Bundles in `NEXT_PUBLIC_CAMPAIGN_EXCLUDE_SLUGS` excluded. Test: `npm run test:campaign-pricing`.