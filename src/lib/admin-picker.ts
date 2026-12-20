/** Admin panelinde body'ye portal edilen tarih / seçim katmanları açık mı */
export function isAdminPickerOverlayOpen(): boolean {
  if (typeof document === 'undefined') return false
  return Boolean(
    document.querySelector('.pn-date-field--open, .pn-native-select--open, .pn-floating-layer')
  )
}

export function isInsideAdminFloatingPanel(target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false
  const el = target instanceof Element ? target : target.parentElement
  return Boolean(el?.closest('.pn-floating-layer'))
}