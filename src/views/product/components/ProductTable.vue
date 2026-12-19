<template>
  <el-table
    v-loading="loading"
    :data="data"
    row-key="id"
    class="product-table"
    :row-class-name="rowClassName"
  >
    <el-table-column label="商品图片" width="74" align="center">
      <template #default="{ row }">
        <ProductImage :src="row.image" :alt="row.name" :size="46" :radius="9" />
      </template>
    </el-table-column>

    <el-table-column label="商品名称" min-width="168">
      <template #default="{ row }">
        <div class="product-name-cell">
          <strong>{{ row.name }}</strong>
          <span>{{ row.id }}</span>
        </div>
      </template>
    </el-table-column>

    <el-table-column prop="code" label="商品编号" width="104">
      <template #default="{ row }">
        <span class="code-text">{{ row.code }}</span>
      </template>
    </el-table-column>

    <el-table-column label="商品分类" width="96">
      <template #default="{ row }">
        <span class="category-pill">{{ row.category }}</span>
      </template>
    </el-table-column>

    <el-table-column label="商品售价" width="104" align="right">
      <template #default="{ row }">
        <span class="price-text">{{ formatCurrency(row.price) }}</span>
      </template>
    </el-table-column>

    <el-table-column label="商品库存" width="124">
      <template #default="{ row }">
        <div class="stock-cell" :class="`is-${stockState(row).key}`">
          <span class="stock-number">{{ row.stock }}</span>
          <el-tag
            v-if="stockState(row).key !== 'normal'"
            :type="stockState(row).type"
            size="small"
            effect="light"
            round
          >
            {{ stockState(row).label }}
          </el-tag>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="商品状态" width="88" align="center">
      <template #default="{ row }">
        <el-tag class="status-tag" :type="getStatusType(row.status)" effect="light" round>
          {{ getStatusLabel(row.status) }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="创建时间" width="144">
      <template #default="{ row }">
        <span class="time-text">{{ formatDateTime(row.createdAt) }}</span>
      </template>
    </el-table-column>

    <el-table-column v-if="hasProductActions" label="操作" width="244" fixed="right">
      <template #default="{ row }">
        <div class="row-actions">
          <el-button v-permission="'product:view'" link type="primary" @click="emit('detail', row)"
            >查看详情</el-button
          >
          <el-button v-permission="'product:edit'" link type="primary" @click="emit('edit', row)"
            >编辑</el-button
          >
          <el-button v-permission="'product:stock'" link type="primary" @click="emit('stock', row)"
            >库存</el-button
          >
          <el-button
            v-permission="'product:status'"
            link
            :type="row.status === PRODUCT_STATUS.ON_SALE ? 'warning' : 'success'"
            :loading="statusUpdatingId === row.id"
            @click="emit('toggle-status', row)"
          >
            {{ row.status === PRODUCT_STATUS.ON_SALE ? '下架' : '上架' }}
          </el-button>
          <el-button v-permission="'product:delete'" link type="danger" @click="emit('remove', row)"
            >删除</el-button
          >
        </div>
      </template>
    </el-table-column>

    <template #empty>
      <el-empty v-if="!loading" :image-size="90" description="没有找到符合条件的商品">
        <el-button v-if="hasFilters" @click="emit('reset-filters')">清空筛选条件</el-button>
      </el-empty>
    </template>
  </el-table>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { hasAnyPermission } from '@/utils/permission'
import { useRbacRevision } from '@/composables/useRbacRevision'
import {
  LOW_STOCK_THRESHOLD,
  PRODUCT_STATUS,
  getStatusLabel,
  getStatusType,
  getStockState
} from '@/constants/product'
import ProductImage from './ProductImage.vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  hasFilters: { type: Boolean, default: false },
  statusUpdatingId: { type: String, default: '' },
  threshold: { type: Number, default: LOW_STOCK_THRESHOLD }
})

const emit = defineEmits(['detail', 'edit', 'stock', 'toggle-status', 'remove', 'reset-filters'])

const rbacRevision = useRbacRevision()
const hasProductActions = computed(() => {
  rbacRevision.value
  return hasAnyPermission([
    'product:view',
    'product:edit',
    'product:stock',
    'product:status',
    'product:delete'
  ])
})

function stockState(row) {
  return getStockState(row.stock, props.threshold)
}

function rowClassName({ row }) {
  if (row.stock <= 0) return 'is-out-of-stock'
  if (row.stock <= props.threshold) return 'is-low-stock'
  return ''
}
</script>

<style scoped lang="scss">
.product-table {
  width: 100%;
  --el-table-header-bg-color: #fafbfe;
  --el-table-border-color: var(--zy-border-light);
  --el-table-row-hover-bg-color: #f8faff;

  :deep(th.el-table__cell) {
    height: 46px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--zy-text-secondary);
    background: #fafbfe;
  }

  :deep(td.el-table__cell) {
    padding: 11px 0;
    border-bottom-color: var(--zy-border-light);
  }

  :deep(.cell) {
    padding: 0 14px;
  }

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }

  :deep(.el-table__row.is-low-stock > td.el-table__cell) {
    background: #fffcf3;
  }

  :deep(.el-table__row.is-low-stock > td.el-table__cell:first-child) {
    box-shadow: inset 3px 0 0 #f59e0b;
  }

  :deep(.el-table__row.is-out-of-stock > td.el-table__cell) {
    background: #fff8f8;
  }

  :deep(.el-table__row.is-out-of-stock > td.el-table__cell:first-child) {
    box-shadow: inset 3px 0 0 #e5484d;
  }

  :deep(.el-table__row.is-low-stock:hover > td.el-table__cell) {
    background: #fff8e7 !important;
  }

  :deep(.el-table__row.is-out-of-stock:hover > td.el-table__cell) {
    background: #fff2f2 !important;
  }
}

.product-name-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  strong {
    overflow: hidden;
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    font-size: 11px;
    letter-spacing: 0.3px;
    color: var(--zy-text-placeholder);
  }
}

.code-text {
  font-size: 12.5px;
  color: var(--zy-text-regular);
  font-variant-numeric: tabular-nums;
}

.category-pill {
  display: inline-block;
  padding: 2px 9px;
  font-size: 12px;
  color: #3a56a8;
  background: #f3f6ff;
  border-radius: 999px;
  white-space: nowrap;
}

.price-text {
  font-size: 13px;
  font-weight: 600;
  color: var(--zy-text-primary);
  font-variant-numeric: tabular-nums;
}

.stock-cell {
  display: flex;
  align-items: center;
  gap: 7px;

  &.is-low .stock-number {
    font-weight: 600;
    color: #b45309;
  }

  &.is-out .stock-number {
    font-weight: 600;
    color: #dc2626;
  }
}

.stock-number {
  font-size: 13px;
  color: var(--zy-text-regular);
  font-variant-numeric: tabular-nums;
}

.time-text {
  font-size: 12px;
  color: var(--zy-text-secondary);
  font-variant-numeric: tabular-nums;
}

.row-actions {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;

  :deep(.el-button + .el-button) {
    margin-left: 9px;
  }

  :deep(.el-button) {
    font-size: 12.5px;
  }
}

@media (max-width: 576px) {
  .product-table :deep(.cell) {
    padding: 0 10px;
  }
}
</style>
