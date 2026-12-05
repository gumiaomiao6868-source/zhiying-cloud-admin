<template>
  <article class="stat-card" :class="`is-${color}`">
    <div class="stat-card__top">
      <div class="stat-card__icon">
        <el-icon :size="22"><component :is="icon" /></el-icon>
      </div>
      <span class="stat-card__trend" :class="trend >= 0 ? 'is-up' : 'is-down'">
        <el-icon :size="12">
          <CaretTop v-if="trend >= 0" />
          <CaretBottom v-else />
        </el-icon>
        {{ Math.abs(trend).toFixed(1) }}%
      </span>
    </div>

    <p class="stat-card__title">{{ title }}</p>
    <div class="stat-card__value">
      <span v-if="prefix" class="stat-card__prefix">{{ prefix }}</span>
      <span>{{ displayValue }}</span>
    </div>

    <div class="stat-card__footer">
      <span class="stat-card__hint">{{ trendLabel }}</span>
      <Sparkline class="stat-card__spark" :points="spark" :color="accent" />
    </div>
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Sparkline from './Sparkline.vue'

const props = defineProps({
  title: { type: String, required: true },
  value: { type: Number, default: 0 },
  prefix: { type: String, default: '' },
  icon: { type: String, default: 'DataLine' },
  color: { type: String, default: 'blue' },
  trend: { type: Number, default: 0 },
  trendLabel: { type: String, default: '较上周' },
  spark: { type: Array, default: () => [] }
})

const ACCENTS = {
  blue: '#1f4ed8',
  green: '#16a34a',
  orange: '#f59e0b',
  purple: '#7c5cf0'
}

const accent = computed(() => ACCENTS[props.color] || ACCENTS.blue)

const animatedValue = ref(0)
let frame = null

function runCountUp(target) {
  cancelAnimationFrame(frame)
  const start = performance.now()
  const from = animatedValue.value
  const duration = 900
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    animatedValue.value = Math.round(from + (target - from) * eased)
    if (progress < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

watch(
  () => props.value,
  (value) => runCountUp(value),
  { immediate: true }
)

onBeforeUnmount(() => cancelAnimationFrame(frame))

const displayValue = computed(
  () => Math.round(animatedValue.value).toLocaleString('zh-CN')
)
</script>

<style scoped lang="scss">
.stat-card {
  --accent: #1f4ed8;
  --accent-soft: rgba(31, 78, 216, 0.1);
  position: relative;
  padding: 20px 20px 14px;
  background: var(--zy-bg-card);
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-lg);
  box-shadow: var(--zy-shadow-card);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(120px 80px at 100% 0%, var(--accent-soft), transparent 70%);
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--zy-shadow-hover);
  }

  &.is-blue {
    --accent: #1f4ed8;
    --accent-soft: rgba(31, 78, 216, 0.1);
  }

  &.is-green {
    --accent: #16a34a;
    --accent-soft: rgba(22, 163, 74, 0.1);
  }

  &.is-orange {
    --accent: #f59e0b;
    --accent-soft: rgba(245, 158, 11, 0.12);
  }

  &.is-purple {
    --accent: #7c5cf0;
    --accent-soft: rgba(124, 92, 240, 0.1);
  }
}

.stat-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.stat-card__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  color: var(--accent);
  background: var(--accent-soft);
}

.stat-card__trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 999px;

  &.is-up {
    color: #15803d;
    background: #ecfdf3;
  }

  &.is-down {
    color: #dc2626;
    background: #fef2f2;
  }
}

.stat-card__title {
  margin-top: 18px;
  font-size: 13px;
  color: var(--zy-text-secondary);
}

.stat-card__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 6px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: var(--zy-text-primary);
  font-variant-numeric: tabular-nums;
}

.stat-card__prefix {
  font-size: 16px;
  font-weight: 600;
  color: var(--zy-text-regular);
}

.stat-card__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
}

.stat-card__hint {
  font-size: 12px;
  color: var(--zy-text-placeholder);
  white-space: nowrap;
}

.stat-card__spark {
  width: 96px;
  flex-shrink: 0;
}
</style>
