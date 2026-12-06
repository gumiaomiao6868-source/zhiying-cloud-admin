<template>
  <div class="page-container order-page">
    <PageHeader title="订单管理" subtitle="跟踪订单付款、发货、物流与退款处理">
      <template #actions>
        <el-tag type="info" effect="plain" round>订单履约实时数据</el-tag>
      </template>
    </PageHeader>

    <OrderStats :stats="stats" :loading="loading" />

    <OrderFilters
      :filters="filters"
      @search="handleFilterSearch"
      @reset="handleFilterReset"
    />

    <section class="table-panel card-panel">
      <header class="table-panel__head">
        <div class="table-panel__title">
          <h3>订单列表</h3>
          <p>
            共 <strong>{{ total }}</strong> 笔订单
            <span v-if="hasFilters"> · 已应用筛选条件</span>
          </p>
        </div>
        <div class="table-panel__tools">
          <el-button v-permission="'order:reset'" class="restore-btn" text @click="handleRestore">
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

      <nav class="status-tabs" aria-label="订单状态筛选">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="status-tab"
          :class="{ 'is-active': query.status === tab.value }"
          :aria-pressed="query.status === tab.value"
          @click="handleStatusTab(tab.value)"
        >
          <span>{{ tab.label }}</span>
          <em>{{ tab.count }}</em>
        </button>
      </nav>

      <OrderTable
        :data="list"
        :loading="loading"
        :has-filters="hasFilters"
        :action-loading-id="actionLoadingId"
        @detail="openDetail"
        @logistics="openDetail"
        @pay="handlePay"
        @ship="openShip"
        @complete="handleComplete"
        @refund="openRefund"
        @cancel="openCancel"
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

    <OrderDetailDialog
      v-model="detailVisible"
      :order="detailOrder"
      :action-loading="submitting"
      @pay="handlePay"
      @ship="openShip"
      @complete="handleComplete"
      @cancel="openCancel"
      @refund="openRefund"
    />

    <OrderShipDialog
      v-model="shipVisible"
      :order="shipTarget"
      :submitting="submitting"
      @submit="handleShipSubmit"
    />

    <OrderCancelDialog
      v-model="cancelVisible"
      :order="cancelTarget"
      :submitting="submitting"
      @submit="handleCancelSubmit"
    />

    <OrderRefundDialog
      v-model="refundVisible"
      :order="refundTarget"
      :submitting="submitting"
      @submit="handleRefundSubmit"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { ORDER_STATUS, ORDER_STATUS_OPTIONS } from '@/constants/order'
import OrderStats from './components/OrderStats.vue'
import OrderFilters from './components/OrderFilters.vue'
import OrderTable from './components/OrderTable.vue'
import OrderDetailDialog from './components/OrderDetailDialog.vue'
import OrderShipDialog from './components/OrderShipDialog.vue'
import OrderCancelDialog from './components/OrderCancelDialog.vue'
import OrderRefundDialog from './components/OrderRefundDialog.vue'
import { useOrderList } from './useOrderList'
import { ensurePermission } from '@/utils/permissionGuard'

const {
  loading,
  actionLoadingId,
  submitting,
  list,
  total,
  stats,
  query,
  hasFilters,
  fetchList,
  handleSearch,
  handleReset,
  handleStatusChange,
  handlePageChange,
  handleSizeChange,
  confirmPayment,
  shipOrder,
  completeOrder,
  cancelOrder,
  refundOrder,
  restoreOrders
} = useOrderList()

function createEmptyFilters() {
  return { keyword: '', status: '', startDate: '', endDate: '' }
}

const filters = reactive(createEmptyFilters())

const STAT_KEYS = {
  [ORDER_STATUS.PENDING_PAYMENT]: 'pendingPayment',
  [ORDER_STATUS.PENDING_SHIPMENT]: 'pendingShipment',
  [ORDER_STATUS.SHIPPING]: 'shipping',
  [ORDER_STATUS.COMPLETED]: 'completed',
  [ORDER_STATUS.CANCELLED]: 'cancelled',
  [ORDER_STATUS.REFUNDED]: 'refunded'
}

const statusTabs = computed(() => [
  { label: '全部', value: '', count: stats.value.total },
  ...ORDER_STATUS_OPTIONS.map((option) => ({
    label: option.label,
    value: option.value,
    count: stats.value[STAT_KEYS[option.value]] || 0
  }))
])

function handleFilterSearch(payload) {
  Object.assign(filters, payload)
  handleSearch(payload)
}

function handleFilterReset() {
  Object.assign(filters, createEmptyFilters())
  handleReset()
}

function handleStatusTab(status) {
  if (query.status === status) return
  filters.status = status
  handleStatusChange(status)
}

const detailVisible = ref(false)
const detailOrder = ref(null)
const shipVisible = ref(false)
const shipTarget = ref(null)
const cancelVisible = ref(false)
const cancelTarget = ref(null)
const refundVisible = ref(false)
const refundTarget = ref(null)

function syncDetail(updated) {
  if (!updated) return
  if (detailVisible.value && detailOrder.value?.id === updated.id) {
    detailOrder.value = updated
  }
}

function openDetail(row) {
  if (!ensurePermission('order:view')) return
  detailOrder.value = row
  detailVisible.value = true
}

function openShip(row) {
  if (!ensurePermission('order:ship')) return
  shipTarget.value = row
  shipVisible.value = true
}

function openCancel(row) {
  if (!ensurePermission('order:cancel')) return
  cancelTarget.value = row
  cancelVisible.value = true
}

function openRefund(row) {
  if (!ensurePermission('order:refund')) return
  refundTarget.value = row
  refundVisible.value = true
}

async function handlePay(row) {
  const updated = await confirmPayment(row)
  syncDetail(updated)
}

async function handleShipSubmit(payload) {
  const updated = await shipOrder(shipTarget.value, payload)
  if (!updated) return
  shipVisible.value = false
  syncDetail(updated)
}

async function handleCancelSubmit(payload) {
  const updated = await cancelOrder(cancelTarget.value, payload)
  if (!updated) return
  cancelVisible.value = false
  syncDetail(updated)
}

async function handleComplete(row) {
  const updated = await completeOrder(row)
  syncDetail(updated)
}

async function handleRefundSubmit(payload) {
  const updated = await refundOrder(refundTarget.value, payload)
  if (!updated) return
  refundVisible.value = false
  syncDetail(updated)
}

async function handleRestore() {
  const success = await restoreOrders()
  if (!success) return
  Object.assign(filters, createEmptyFilters())
  detailVisible.value = false
  shipVisible.value = false
  cancelVisible.value = false
  refundVisible.value = false
}

onMounted(fetchList)
</script>

<style scoped lang="scss">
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

.status-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 22px;
  overflow-x: auto;
  border-bottom: 1px solid var(--zy-border-light);

  &::-webkit-scrollbar {
    height: 0;
  }
}

.status-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  height: 42px;
  padding: 0 12px;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 12.5px;
  color: var(--zy-text-secondary);
  cursor: pointer;
  transition: color 0.2s ease;

  em {
    min-width: 20px;
    padding: 1px 6px;
    font-size: 11px;
    font-style: normal;
    font-weight: 600;
    color: var(--zy-text-secondary);
    background: #f2f5fb;
    border-radius: 999px;
    font-variant-numeric: tabular-nums;
    transition:
      color 0.2s ease,
      background 0.2s ease;
  }

  &::after {
    content: '';
    position: absolute;
    right: 12px;
    bottom: -1px;
    left: 12px;
    height: 2px;
    background: transparent;
    border-radius: 2px;
    transition: background 0.2s ease;
  }

  &:hover {
    color: var(--zy-primary);
  }

  &.is-active {
    color: var(--zy-primary);
    font-weight: 600;

    em {
      color: var(--zy-primary);
      background: var(--zy-primary-soft);
    }

    &::after {
      background: var(--zy-primary);
    }
  }
}

.table-panel__footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 22px 18px;
  border-top: 1px solid var(--zy-border-light);
}

@media (max-width: 576px) {
  .table-panel__head {
    padding: 16px 14px 10px;
  }

  .status-tabs {
    padding: 0 8px;
  }

  .status-tab {
    height: 40px;
    padding: 0 9px;

    &::after {
      right: 9px;
      left: 9px;
    }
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
