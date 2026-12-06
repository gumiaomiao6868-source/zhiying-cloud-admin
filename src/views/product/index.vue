<template>
  <div class="page-container product-page">
    <PageHeader title="商品管理" subtitle="维护商品资料、价格、库存与上下架状态">
      <template #actions>
        <el-button v-permission="'product:create'" type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>
          <span>新增商品</span>
        </el-button>
      </template>
    </PageHeader>

    <ProductStats :stats="stats" :loading="loading" />

    <div v-if="stats.lowStock > 0" class="stock-tip" data-testid="stock-warning">
      <el-icon :size="16"><WarningFilled /></el-icon>
      <span>
        库存预警：有 <strong>{{ stats.lowStock }}</strong> 件商品库存不足（阈值
        {{ stats.threshold }} 件，其中 {{ stats.outOfStock }} 件已缺货），请及时补货。
      </span>
    </div>

    <ProductFilters
      :filters="filters"
      @search="handleFilterSearch"
      @reset="handleFilterReset"
    />

    <section class="table-panel card-panel">
      <header class="table-panel__head">
        <div class="table-panel__title">
          <h3>商品列表</h3>
          <p>
            共 <strong>{{ total }}</strong> 件商品<span v-if="hasFilters"> · 已应用筛选条件</span>
          </p>
        </div>
        <div class="table-panel__tools">
          <el-button v-permission="'product:reset'" class="restore-btn" text @click="handleRestore">
            <el-icon><RefreshLeft /></el-icon>
            <span>恢复初始数据</span>
          </el-button>
          <el-tooltip content="刷新列表" placement="top">
            <el-button class="refresh-btn" circle :loading="loading" @click="fetchList">
              <el-icon v-if="!loading"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </header>

      <ProductTable
        :data="list"
        :loading="loading"
        :has-filters="hasFilters"
        :status-updating-id="statusUpdatingId"
        :threshold="stats.threshold"
        @detail="openDetail"
        @edit="openEdit"
        @stock="openStock"
        @toggle-status="toggleProductStatus"
        @remove="removeProduct"
        @reset-filters="handleFilterReset"
      />

      <footer class="table-panel__footer">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </footer>
    </section>

    <ProductFormDialog
      v-model="formVisible"
      :product="editingProduct"
      :submitting="submitting"
      @submit="handleFormSubmit"
    />

    <ProductDetailDialog
      v-model="detailVisible"
      :product="detailProduct"
      @edit="handleEditFromDetail"
    />

    <ProductStockDialog
      v-model="stockVisible"
      :product="stockProduct"
      :submitting="stockSubmitting"
      :threshold="stats.threshold"
      @submit="handleStockSubmit"
    />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import ProductStats from './components/ProductStats.vue'
import ProductFilters from './components/ProductFilters.vue'
import ProductTable from './components/ProductTable.vue'
import ProductFormDialog from './components/ProductFormDialog.vue'
import ProductDetailDialog from './components/ProductDetailDialog.vue'
import ProductStockDialog from './components/ProductStockDialog.vue'
import { useProductList } from './useProductList'
import { ensurePermission } from '@/utils/permissionGuard'

const {
  loading,
  submitting,
  stockSubmitting,
  statusUpdatingId,
  list,
  total,
  stats,
  query,
  hasFilters,
  fetchList,
  handleSearch,
  handleReset,
  handlePageChange,
  handleSizeChange,
  saveProduct,
  toggleProductStatus,
  updateStock,
  removeProduct,
  restoreProducts
} = useProductList()

function createEmptyFilters() {
  return { name: '', category: '', status: '' }
}

const filters = reactive(createEmptyFilters())

function handleFilterSearch(payload) {
  Object.assign(filters, payload)
  handleSearch(payload)
}

function handleFilterReset() {
  Object.assign(filters, createEmptyFilters())
  handleReset()
}

const formVisible = ref(false)
const editingProduct = ref(null)
const detailVisible = ref(false)
const detailProduct = ref(null)
const stockVisible = ref(false)
const stockProduct = ref(null)

function openCreate() {
  if (!ensurePermission('product:create')) return
  editingProduct.value = null
  formVisible.value = true
}

function openEdit(row) {
  if (!ensurePermission('product:edit')) return
  editingProduct.value = { ...row }
  formVisible.value = true
}

function openDetail(row) {
  if (!ensurePermission('product:view')) return
  detailProduct.value = row
  detailVisible.value = true
}

function openStock(row) {
  if (!ensurePermission('product:stock')) return
  stockProduct.value = row
  stockVisible.value = true
}

async function handleFormSubmit(payload) {
  const success = await saveProduct(payload, editingProduct.value?.id)
  if (success) {
    formVisible.value = false
  }
}

function handleEditFromDetail(product) {
  detailVisible.value = false
  openEdit(product)
}

async function handleStockSubmit(stock) {
  if (!stockProduct.value) return
  const success = await updateStock(stockProduct.value, stock)
  if (success) {
    stockVisible.value = false
  }
}

async function handleRestore() {
  const success = await restoreProducts()
  if (success) {
    Object.assign(filters, createEmptyFilters())
  }
}

onMounted(fetchList)
</script>

<style scoped lang="scss">
.stock-tip {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 16px;
  padding: 11px 15px;
  font-size: 12.5px;
  line-height: 1.5;
  color: #92600a;
  background: #fff8e8;
  border: 1px solid #fde8b8;
  border-radius: var(--zy-radius-md);

  .el-icon {
    flex-shrink: 0;
    color: #d97706;
  }

  strong {
    font-weight: 600;
    color: #b45309;
  }
}

.table-panel {
  overflow: hidden;
}

.table-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 22px 14px;
}

.table-panel__title {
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

  strong {
    font-weight: 600;
    color: var(--zy-primary);
  }
}

.table-panel__tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.restore-btn {
  font-size: 12.5px;
  color: var(--zy-text-secondary);
}

.refresh-btn {
  flex-shrink: 0;
  color: var(--zy-text-secondary);
}

.table-panel__footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 22px 18px;
  border-top: 1px solid var(--zy-border-light);
}

@media (max-width: 576px) {
  .stock-tip {
    margin-top: 12px;
    padding: 10px 12px;
  }

  .table-panel__head {
    padding: 16px 14px 10px;
  }

  .table-panel__footer {
    justify-content: flex-start;
    padding: 12px 10px;
    overflow-x: auto;
  }

  .table-panel__footer :deep(.el-pagination) {
    flex-wrap: wrap;
    row-gap: 8px;
    justify-content: flex-start;
  }

  .table-panel__footer :deep(.el-pagination__jump) {
    display: none;
  }
}
</style>
