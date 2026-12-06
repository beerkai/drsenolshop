// Workers derlemesinde @sentry/nextjs yerine no-op (DISABLE_SENTRY=1).

export function captureException(_error: unknown) {}
export function captureMessage(_message: string) {}
export async function flush() {}
export function init() {}

export default {
  captureException,
  captureMessage,
  flush,
  init,
}