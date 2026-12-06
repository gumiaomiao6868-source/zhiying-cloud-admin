import { hasAnyPermission, hasPermission } from '@/utils/permission'
import { onRbacChanged } from '@/utils/rbacEvents'

const originalDisplay = new WeakMap()
const elementBindings = new WeakMap()
const trackedElements = new Set()
let unsubscribe = null

function isAllowed(value) {
  return Array.isArray(value) ? hasAnyPermission(value) : hasPermission(value)
}

function applyPermission(el, binding) {
  if (!(el instanceof HTMLElement)) return

  if (!originalDisplay.has(el)) {
    originalDisplay.set(el, el.style.display)
  }

  if (isAllowed(binding.value)) {
    el.style.display = originalDisplay.get(el) || ''
    el.removeAttribute('aria-hidden')
  } else {
    el.style.display = 'none'
    el.setAttribute('aria-hidden', 'true')
  }
}

function refreshTrackedElements() {
  trackedElements.forEach((el) => {
    const binding = elementBindings.get(el)
    if (binding) applyPermission(el, binding)
  })
}

function ensureSubscription() {
  if (unsubscribe) return
  unsubscribe = onRbacChanged(refreshTrackedElements)
}

export default {
  mounted(el, binding) {
    elementBindings.set(el, binding)
    trackedElements.add(el)
    ensureSubscription()
    applyPermission(el, binding)
  },
  updated(el, binding) {
    elementBindings.set(el, binding)
    applyPermission(el, binding)
  },
  unmounted(el) {
    trackedElements.delete(el)
    elementBindings.delete(el)
    originalDisplay.delete(el)
  }
}
