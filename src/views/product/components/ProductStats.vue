<template>
  <section class="product-stats" v-loading="loading">
    <article
      v-for="card in cards"
      :key="card.key"
      class="product-stat"
      :class="`is-${card.color}`"
      :data-stat-key="card.key"
    >
      <div class="product-stat__top">
        <span class="product-stat__icon">
          <el-icon :size="21"><component :is="card.icon" /></el-icon>
        </span>
        <span v-if="card.badge" class="product-stat__badge">{{ card.badge }}</span>
      </div>

      <p class="product-stat__title">{{ card.title }}</p>
      <p class="product-stat__value">
        <span class="product-stat__number">{{ card.value.toLocaleString('zh-CN') }}</span>
        <span class="product-stat__unit">件</span>
      </p>

      <div class="product-stat__bar">
        <i :style="{ width: `${card.percent}%` }"></i>
      </div>
      <p class="product-stat__hint">{{ card.hint }}</p>
    </article>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { PRODUCT_CATEGORIES } from '@/constants/product'

const props = defineProps({
  stats: {
    type: Object,
    default: () => ({
      total: 0,
      onSale: 0,
      offSale: 0,
      lowStock: 0,
      outOfStock: 0,
      threshold: 10
    })
  },
  loading: { type: Boolean, default: false }
})

function percent(value) {
  if (!props.stats.total) return 0
  return Math.round((value / props.stats.total) * 1000) / 10
}

const cards = computed(() => {
  const { total, onSale, offSale, lowStock, outOfStock, threshold } = props.stats
  return [
    {
      key: 'total',
      title: '商品总数',
      value: total,
      icon: 'Goods',
      color: 'blue',
      percent: 100,
      badge: `${PRODUCT_CATEGORIES.length} 个分类`,
      hint: '覆盖平台全部商品资料'
    },
    {
      key: 'onSale',
      title: '在售商品',
      value: onSale,
      icon: 'CircleCheck',
      color: 'green',
      percent: percent(onSale),
      badge: `${percent(onSale)}%`,
      hint: '当前正常对外销售'
    },
    {
      key: 'offSale',
      title: '已下架商品',
      value: offSale,
      icon: 'SoldOut',
      color: 'orange',
      percent: percent(offSale),
      badge: `${percent(offSale)}%`,
      hint: '暂停销售，可随时上架'
    },
    {
      key: 'lowStock',
      title: '库存预警商品',
      value: lowStock,
      icon: 'WarningFilled',
      color: 'red',
      percent: percent(lowStock),
      badge: `阈值 ≤ ${threshold}`,
      hint: `其中 ${outOfStock} 件已缺货，请及时补货`
    }
  ]
})
</script>

<style scoped lang="scss">
.product-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  min-height: 150px;
}

.product-stat {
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

  &.is-green {
    --accent: #16a34a;
    --accent-soft: rgba(22, 163, 74, 0.1);
  }

  &.is-orange {
    --accent: #f59e0b;
    --accent-soft: rgba(245, 158, 11, 0.13);
  }

  &.is-red {
    --accent: #e5484d;
    --accent-soft: rgba(229, 72, 77, 0.1);
  }
}

.product-stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.product-stat__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 11px;
}

.product-stat__badge {
  padding: 3px 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 999px;
  white-space: nowrap;
}

.product-stat__title {
  margin-top: 15px;
  font-size: 13px;
  color: var(--zy-text-secondary);
}

.product-stat__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 4px;
}

.product-stat__number {
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: var(--zy-text-primary);
  font-variant-numeric: tabular-nums;
}

.product-stat__unit {
  font-size: 12px;
  color: var(--zy-text-placeholder);
}

.product-stat__bar {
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

.product-stat__hint {
  margin-top: 8px;
  overflow: hidden;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1280px) {
  .product-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px) {
  .product-stats {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
</style>
