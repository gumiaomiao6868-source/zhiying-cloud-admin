<template>
  <span
    class="user-avatar"
    :style="avatarStyle"
    :title="name"
    aria-hidden="true"
  >
    {{ initial }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: '' },
  seed: { type: String, default: '' },
  size: { type: Number, default: 38 }
})

const gradients = [
  ['#5c81e6', '#1f4ed8'],
  ['#34c9a9', '#0e9f86'],
  ['#f6b73c', '#e0821a'],
  ['#9274f5', '#5b3fd0'],
  ['#38bdf8', '#0678b8'],
  ['#f47f9a', '#d94466']
]

function hashString(value) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 9973
  }
  return hash
}

const colorPair = computed(() => {
  const key = props.seed || props.name || 'user'
  return gradients[hashString(key) % gradients.length]
})

const initial = computed(() => {
  const trimmed = props.name.trim()
  if (!trimmed) return '用'
  return trimmed.length > 2 ? trimmed.slice(-2) : trimmed
})

const avatarStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  fontSize: `${Math.round(props.size * 0.32)}px`,
  background: `linear-gradient(135deg, ${colorPair.value[0]} 0%, ${colorPair.value[1]} 100%)`
}))
</script>

<style scoped lang="scss">
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-weight: 600;
  letter-spacing: 0.4px;
  color: #ffffff;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(31, 78, 216, 0.18);
  user-select: none;
}
</style>
