/**
 * deleteTestOrder guard mantığı — canlı DB çağrısı yok; API sözleşmesi dokümantasyonu.
 * Gerçek silme: DELETE /api/admin/orders/:id + .eq('is_test', true)
 */

assertions()

function assertions() {
  const NON_TEST_MESSAGE = 'Yalnızca test siparişleri silinebilir.'

  function guard(is_test: boolean | null | undefined): { allowed: boolean; message?: string } {
    if (is_test !== true) {
      return { allowed: false, message: NON_TEST_MESSAGE }
    }
    return { allowed: true }
  }

  if (guard(true).allowed !== true) throw new Error('test order should be deletable')
  if (guard(false).allowed !== false || guard(false).message !== NON_TEST_MESSAGE) {
    throw new Error('real order must be blocked')
  }
  if (guard(null).allowed !== false) throw new Error('null is_test must be blocked')
  if (guard(undefined).allowed !== false) throw new Error('undefined is_test must be blocked')

  console.log('delete-test-order-guard: ok')
}