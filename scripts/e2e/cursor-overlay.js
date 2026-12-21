// E2E video kaydı için görünür imleç + özel tuş etiketi (tıklamayı engellemez).
;(() => {
  if (window.__e2eOverlay) return
  window.__e2eOverlay = true
  const mount = () => {
    const dot = document.createElement('div')
    dot.style.cssText =
      'position:fixed;z-index:2147483647;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(220,38,38,.55);border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.4);pointer-events:none;left:-50px;top:-50px;transition:transform .08s'
    document.documentElement.appendChild(dot)
    window.addEventListener('mousemove', (e) => {
      dot.style.left = e.clientX + 'px'
      dot.style.top = e.clientY + 'px'
    }, true)
    window.addEventListener('mousedown', () => (dot.style.transform = 'scale(.7)'), true)
    window.addEventListener('mouseup', () => (dot.style.transform = ''), true)
    const label = document.createElement('div')
    label.style.cssText =
      'position:fixed;z-index:2147483647;right:16px;bottom:16px;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.75);color:#fff;font:600 14px system-ui;pointer-events:none;display:none'
    document.documentElement.appendChild(label)
    let timer
    window.addEventListener('keydown', (e) => {
      const special = e.key.length > 1 || e.metaKey || e.ctrlKey || e.altKey
      if (!special || (e.target && e.target.type === 'password')) return
      const names = { Escape: 'Esc', Enter: '↵', Tab: '⇥' }
      label.textContent = [e.metaKey && '⌘', e.ctrlKey && 'Ctrl', e.altKey && 'Alt', names[e.key] || e.key].filter(Boolean).join(' ')
      label.style.display = 'block'
      clearTimeout(timer)
      timer = setTimeout(() => (label.style.display = 'none'), 1000)
    }, true)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
  else mount()
})()
