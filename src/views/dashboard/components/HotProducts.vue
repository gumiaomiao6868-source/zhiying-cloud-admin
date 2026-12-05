<template>
  <section class="hot-products card-panel">
    <header class="hot-products__head">
      <div>
        <h3>热门商品排行</h3>
        <p>按近 30 天销量排序</p>
      </div>
      <span class="head-note">
        <el-icon :size="13"><TrendCharts /></el-icon>
        TOP 5
      </span>
    </header>

    <div class="ranking">
      <div class="ranking__head">
        <span>排名 / 商品</span>
        <span class="col-category">分类</span>
        <span class="col-sales">销量</span>
        <span class="col-revenue">销售额</span>
        <span class="col-growth">环比</span>
      </div>

      <div v-for="(product, index) in products" :key="product.id" class="ranking__row">
        <div class="product-cell">
          <span class="rank" :class="`rank--${index + 1}`">{{ index + 1 }}</span>
          <div class="product-meta">
            <strong>{{ product.name }}</strong>
            <div class="sales-bar">
              <i :style="{ width: `${barWidth(product.sales)}%` }"></i>
            </div>
          </div>
        </div>
        <span class="col-category">
          <em class="category-tag">{{ product.category }}</em>
        </span>
        <span class="col-sales">{{ product.sales.toLocaleString('zh-CN') }}</span>
        <span class="col-revenue">{{ product.revenue.toLocaleString('zh-CN') }}</span>
        <span
          class="col-growth"
          :class="product.growth >= 0 ? 'is-up' : 'is-down'"
        >
          {{ product.growth >= 0 ? '+' : '' }}{{ product.growth }}%
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  products: {
    type: Array,
    default: () => []
  }
})

const maxSales = computed(() =>
  props.products.reduce((max, item) => Math.max(max, item.sales), 0) || 1
)

function barWidth(sales) {
  return Math.max(12, Math.round((sales / maxSales.value) * 100))
}
</script>

<style scoped lang="scss">
.hot-products {
  padding: 20px 22px 10px;
}

.hot-products__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;

  h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 5px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }
}

.head-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.6px;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 999px;
}

.ranking__head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 90px 110px 72px;
  gap: 12px;
  padding: 10px 14px;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  background: #fafbfe;
  border-radius: 9px;
}

.ranking__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 90px 110px 72px;
  gap: 12px;
  align-items: center;
  padding: 15px 14px;
  border-bottom: 1px solid var(--zy-border-light);
  transition: background 0.2s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #fafbfe;
  }
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.rank {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--zy-text-secondary);
  background: #f2f5fa;
  border-radius: 8px;

  &--1 {
    color: #ffffff;
    background: linear-gradient(135deg, #f6b73c, #ee8f1a);
    box-shadow: 0 4px 10px rgba(238, 143, 26, 0.3);
  }

  &--2 {
    color: #ffffff;
    background: linear-gradient(135deg, #9aa9c2, #74839e);
    box-shadow: 0 4px 10px rgba(116, 131, 158, 0.28);
  }

  &--3 {
    color: #ffffff;
    background: linear-gradient(135deg, #d79a6a, #bd7a45);
    box-shadow: 0 4px 10px rgba(189, 122, 69, 0.28);
  }
}

.product-meta {
  min-width: 0;
  flex: 1;

  strong {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.sales-bar {
  width: 100%;
  max-width: 260px;
  height: 4px;
  margin-top: 9px;
  overflow: hidden;
  background: #f0f3f9;
  border-radius: 4px;

  i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #8fb3ff, #1f4ed8);
    transition: width 0.6s ease;
  }
}

.col-category,
.col-sales,
.col-revenue,
.col-growth {
  font-size: 13px;
  color: var(--zy-text-regular);
  font-variant-numeric: tabular-nums;
}

.category-tag {
  display: inline-block;
  padding: 3px 9px;
  font-size: 11px;
  font-style: normal;
  color: #5a6478;
  background: #f4f6fb;
  border-radius: 6px;
}

.col-revenue {
  font-weight: 500;
  color: var(--zy-text-primary);
}

.col-growth {
  font-weight: 600;

  &.is-up {
    color: #15803d;
  }

  &.is-down {
    color: #dc2626;
  }
}

@media (max-width: 992px) {
  .ranking__head {
    display: none;
  }

  .ranking__row {
    grid-template-columns: minmax(0, 1fr) 80px 72px;
  }

  .col-category,
  .col-revenue {
    display: none;
  }
}

@media (max-width: 576px) {
  .hot-products {
    padding: 16px 14px 6px;
  }

  .ranking__row {
    grid-template-columns: minmax(0, 1fr) 64px;
    padding: 13px 6px;
  }

  .col-sales {
    font-size: 12px;
  }

  .col-growth {
    display: none;
  }
}
</style>
