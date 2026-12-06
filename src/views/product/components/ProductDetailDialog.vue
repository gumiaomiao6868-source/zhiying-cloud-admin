<template>
  <el-dialog
    v-model="visible"
    title="商品详情"
    width="min(640px, calc(100vw - 32px))"
    align-center
  >
    <div v-if="product" class="product-detail">
      <div class="detail-profile">
        <ProductImage :src="product.image" :alt="product.name" :size="104" :radius="14" />
        <div class="detail-profile__meta">
          <h4>{{ product.name }}</h4>
          <p>{{ product.code }} · {{ product.category }}</p>
          <div class="detail-profile__tags">
            <el-tag :type="getStatusType(product.status)" effect="light" round>
              {{ getStatusLabel(product.status) }}
            </el-tag>
            <el-tag :type="stockState.type" effect="light" round>
              {{ stockState.label }}
            </el-tag>
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-item">
          <span>商品编号</span>
          <strong>{{ product.code }}</strong>
        </div>
        <div class="detail-item">
          <span>商品分类</span>
          <strong>{{ product.category }}</strong>
        </div>
        <div class="detail-item">
          <span>商品售价</span>
          <strong class="detail-price">{{ formatCurrency(product.price) }}</strong>
        </div>
        <div class="detail-item">
          <span>商品原价</span>
          <strong>{{ formatCurrency(product.originalPrice) }}</strong>
        </div>
        <div class="detail-item">
          <span>商品库存</span>
          <strong :class="`stock-text is-${stockState.key}`">
            {{ product.stock }} 件
            <em v-if="stockState.key !== 'normal'">（{{ stockState.label }}）</em>
          </strong>
        </div>
        <div class="detail-item">
          <span>商品状态</span>
          <strong>{{ getStatusLabel(product.status) }}</strong>
        </div>
        <div class="detail-item">
          <span>创建时间</span>
          <strong>{{ formatDateTime(product.createdAt) }}</strong>
        </div>
        <div class="detail-item">
          <span>商品 ID</span>
          <strong>{{ product.id }}</strong>
        </div>
        <div class="detail-item detail-item--full">
          <span>商品描述</span>
          <strong class="detail-description">{{ product.description || '暂无商品描述' }}</strong>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button v-permission="'product:edit'" type="primary" @click="emit('edit', product)">编辑</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency, formatDateTime } from '@/utils/format'
import {
  LOW_STOCK_THRESHOLD,
  getStatusLabel,
  getStatusType,
  getStockState
} from '@/constants/product'
import ProductImage from './ProductImage.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  product: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'edit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const stockState = computed(() =>
  getStockState(props.product?.stock ?? 0, LOW_STOCK_THRESHOLD)
)
</script>

<style scoped lang="scss">
.product-detail {
  padding-top: 2px;
}

.detail-profile {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px;
  background: linear-gradient(135deg, #f3f7ff 0%, #f8fafd 100%);
  border: 1px solid #e6edfb;
  border-radius: var(--zy-radius-md);

  &__meta {
    flex: 1;
    min-width: 0;

    h4 {
      font-size: 17px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--zy-text-primary);
    }

    p {
      margin-top: 5px;
      font-size: 12.5px;
      color: var(--zy-text-secondary);
    }
  }

  &__tags {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin-top: 18px;
  overflow: hidden;
  background: var(--zy-border-light);
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 13px 16px;
  background: #ffffff;

  span {
    font-size: 12px;
    color: var(--zy-text-secondary);
  }

  strong {
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-primary);
    word-break: break-all;
  }

  &--full {
    grid-column: 1 / -1;
  }
}

.detail-price {
  color: var(--zy-primary) !important;
  font-weight: 600 !important;
  font-variant-numeric: tabular-nums;
}

.detail-description {
  font-weight: 400 !important;
  line-height: 1.75;
  white-space: pre-wrap;
}

.stock-text {
  em {
    font-size: 12px;
    font-style: normal;
  }

  &.is-low {
    color: #b45309 !important;
  }

  &.is-out {
    color: #dc2626 !important;
  }
}

@media (max-width: 576px) {
  .detail-profile {
    gap: 14px;
    padding: 14px;
  }

  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .detail-item--full {
    grid-column: auto;
  }
}
</style>
