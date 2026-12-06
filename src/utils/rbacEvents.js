const RBAC_CHANGED_EVENT = 'zhiying:rbac-changed'

export function notifyRbacChanged(detail = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(RBAC_CHANGED_EVENT, { detail }))
}

export function onRbacChanged(handler) {
  if (typeof window === 'undefined' || typeof handler !== 'function') {
    return () => {}
  }

  const listener = (event) => handler(event.detail)
  window.addEventListener(RBAC_CHANGED_EVENT, listener)
  return () => window.removeEventListener(RBAC_CHANGED_EVENT, listener)
}
