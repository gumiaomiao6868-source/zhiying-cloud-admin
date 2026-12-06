<template>
  <section class="order-stats" v-loading="loading">
    <article
      v-for="card in cards"
      :key="card.key"
      class="order-stat"
      :class="`is-${card.color}`"
      :data-stat-key="card.key"
    >
      <div class="order-stat__top">
        <span class="order-stat__icon">
          <el-icon :size="21"><component :is="card.icon" /></el-icon>
        </span>
        <span class="order-stat__badge">{{ card.badge }}</span>
      </div>

      <p class="order-stat__title">{{ card.title }}</p>
      <p class="order-stat__value" :class="{ 'is-amount': card.key === 'sales' }">
        <span class="order-stat__number">{{ card.valueText }}</span>
        <span v-if="card.unit" class="order-stat__unit">{{ card.unit }}</span>
      </p>

      <div class="order-stat__bar">
        <i :style="{ width: `${card.percent}%` }"></i>
      </div>
      <p class="order-stat__hint">{{ card.hint }}</p>
    </article>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency } from '@/utils/format'

const props = defineProps({
  stats: {
    type: Object,
    default: () => ({
      total: 0,
      pendingShipment: 0,
      shipping: 0,
      paidOrders: 0,
      sales: 0
    })
  },
  loading: { type: Boolean, default: false }
})

function percent(value) {
  if (!props.stats.total) return 0
  return Math.round((value / props.stats.total) * 1000) / 10
}

const cards = computed(() => {
  const { total, pendingShipment, shipping, paidOrders, sales } = props.stats
  return [
    {
      key: 'total',
      title: '订单总数',
      valueText: total.toLocaleString('zh-CN'),
      unit: '单',
      icon: 'Tickets',
      color: 'blue',
      badge: '全部订单',
      percent: 100,
      hint: '覆盖全部订单与历史记录'
    },
    {
      key: 'pendingShipment',
      title: '待发货',
      valueText: pendingShipment.toLocaleString('zh-CN'),
      unit: '单',
      icon: 'Box',
      color: 'orange',
      badge: `${percent(pendingShipment)}%`,
      percent: percent(pendingShipment),
      hint: '已付款，等待商家发货'
    },
    {
      key: 'shipping',
      title: '运输中',
      valueText: shipping.toLocaleString('zh-CN'),
      unit: '单',
      icon: 'Van',
      color: 'cyan',
      badge: `${percent(shipping)}%`,
      percent: percent(shipping),
      hint: '已发货，等待确认收货'
    },
    {
      key: 'sales',
      title: '累计销售额',
      valueText: formatCurrency(sales),
      unit: '',
      icon: 'Wallet',
      color: 'purple',
      badge: `${paidOrders} 笔已支付`,
      percent: percent(paidOrders),
      hint: '仅统计已付款且未退款订单'
    }
  ]
})
</script>

<style scoped lang="scss">
.order-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  min-height: 150px;
}

.order-stat {
  --accent: #1f4ed8;
  --accent-soft: rgba(31, 78, 216, 0.1);
  position: relative;
  padding: 18px 20px 16px;
  overflow: hidden;
  background: var(--zy-bg-card);
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-lg);
  box-shadow: var(--zy-shadow-card);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(130px 90px at 100% 0%, var(--accent-soft), transparent 72%);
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

  &.is-orange {
    --accent: #f59e0b;
    --accent-soft: rgba(245, 158, 11, 0.13);
  }

  &.is-cyan {
    --accent: #0ea5e9;
    --accent-soft: rgba(14, 165, 233, 0.12);
  }

  &.is-purple {
    --accent: #7c5cf0;
    --accent-soft: rgba(124, 92, 240, 0.1);
  }
}

.order-stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.order-stat__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 11px;
}

.order-stat__badge {
  padding: 3px 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 999px;
  white-space: nowrap;
}

.order-stat__title {
  margin-top: 15px;
  font-size: 13px;
  color: var(--zy-text-secondary);
}

.order-stat__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 4px;
  min-width: 0;
}

.order-stat__number {
  overflow: hidden;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: var(--zy-text-primary);
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
  white-space: nowrap;

  .is-amount & {
    font-size: 24px;
  }
}

.order-stat__unit {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--zy-text-placeholder);
}

.order-stat__bar {
  height: 4px;
  margin-top: 12px;
  overflow: hidden;
  background: rgba(27, 36, 55, 0.06);
  border-radius: 999px;

  i {
    display: block;
    height: 100%;
    min-width: 2px;
    background: var(--accent);
    border-radius: inherit;
    transition: width 0.4s ease;
  }
}

.order-stat__hint {
  margin-top: 8px;
  overflow: hidden;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1280px) {
  .order-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px) {
  .order-stats {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
</style>
