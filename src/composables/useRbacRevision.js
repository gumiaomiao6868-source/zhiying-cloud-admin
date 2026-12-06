import { ref } from 'vue'
import { onRbacChanged } from '@/utils/rbacEvents'

const revision = ref(0)
let subscribed = false

function ensureSubscribed() {
  if (subscribed) return
  subscribed = true
  onRbacChanged(() => {
    revision.value += 1
  })
}

export function useRbacRevision() {
  ensureSubscribed()
  return revision
}
