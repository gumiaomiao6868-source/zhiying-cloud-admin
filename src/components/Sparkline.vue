<template>
  <svg class="sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity="0.28" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path :d="areaPath" :fill="`url(#${gradientId})`" />
    <path :d="linePath" fill="none" :stroke="color" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  points: {
    type: Array,
    default: () => []
  },
  color: {
    type: String,
    default: '#1f4ed8'
  }
})

const gradientId = `spark-${Math.random().toString(36).slice(2, 8)}`

const coords = computed(() => {
  const data = props.points.length > 1 ? props.points : [0, 0]
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const stepX = 100 / (data.length - 1)
  return data.map((value, index) => {
    const x = index * stepX
    const y = 28 - ((value - min) / range) * 22
    return [x, y]
  })
})

const linePath = computed(() =>
  coords.value
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ')
)

const areaPath = computed(() => `${linePath.value} L100,32 L0,32 Z`)
</script>

<style scoped lang="scss">
.sparkline {
  width: 100%;
  height: 34px;
  display: block;
}
</style>
