<template>
  <el-table
    v-loading="loading"
    :data="data"
    row-key="id"
    class="order-table"
  >
    <el-table-column label="订单号" min-width="188">
      <template #default="{ row }">
        <div class="order-no-cell">
          <strong>{{ row.orderNo }}</strong>
          <span>{{ row.id }}</span>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="用户" min-width="172">
      <template #default="{ row }">
        <div class="user-cell">
          <UserAvatar :name="row.userName" :seed="row.userId" :size="36" />
          <div class="user-cell__meta">
            <strong>{{ row.userName }}</strong>
            <span>{{ row.userPhone }}</span>
          </div>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="商品信息" min-width="250">
      <template #default="{ row }">
        <div class="item-cell">
          <ProductImage :src="row.items[0]?.image" :size="42" :radius="8" />
          <div class="item-cell__meta">
            <strong>{{ row.items[0]?.name }}</strong>
            <span>
              共 {{ row.totalQuantity }} 件
              <template v-if="row.items.length > 1">
                · 等 {{ row.items.length }} 种商品
              </template>
            </span>
          </div>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="订单金额" width="126" align="right">
      <template #default="{ row }">
        <div class="amount-cell">
          <strong>{{ formatCurrency(row.payAmount) }}</strong>
          <span>商品 {{ formatCurrency(row.goodsAmount) }}</span>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="支付方式" width="104">
      <template #default="{ row }">
        <span class="payment-text">{{ getPaymentMethodLabel(row.paymentMethod) }}</span>
      </template>
    </el-table-column>

    <el-table-column label="订单状态" width="96" align="center">
      <template #default="{ row }">
        <el-tag
          class="status-tag"
          :type="getOrderStatusType(row.status)"
          effect="light"
          round
        >
          {{ getOrderStatusLabel(row.status) }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="下单时间" width="148">
      <template #default="{ row }">
        <span class="time-text">{{ formatDateTime(row.createdAt) }}</span>
      </template>
    </el-table-column>

    <el-table-column v-if="hasOrderActions" label="操作" width="276" fixed="right">
      <template #default="{ row }">
        <div class="row-actions">
          <el-button
            v-permission="'order:view'"
            link
            type="primary"
            :disabled="actionLoadingId === row.id"
            @click="emit('detail', row)"
          >
            查看详情
          </el-button>

          <el-button
            v-if="hasLogistics(row)"
            v-permission="'order:view'"
            link
            type="primary"
            :disabled="actionLoadingId === row.id"
            @click="emit('logistics', row)"
          >
            查看物流
          </el-button>

          <el-button
            v-if="row.status === ORDER_STATUS.PENDING_PAYMENT"
            v-permission="'order:pay'"
            link
            type="success"
            :disabled="actionLoadingId === row.id"
            @click="emit('pay', row)"
          >
            确认收款
          </el-button>

          <el-button
            v-if="row.status === ORDER_STATUS.PENDING_SHIPMENT"
            v-permission="'order:ship'"
            link
            type="primary"
            :disabled="actionLoadingId === row.id"
            @click="emit('ship', row)"
          >
            发货
          </el-button>

          <el-button
            v-if="row.status === ORDER_STATUS.SHIPPING"
            v-permission="'order:complete'"
            link
            type="success"
            :disabled="actionLoadingId === row.id"
            @click="emit('complete', row)"
          >
            确认完成
          </el-button>

          <el-button
            v-if="canRefundOrder(row.status)"
            v-permission="'order:refund'"
            link
            type="danger"
            :disabled="actionLoadingId === row.id"
            @click="emit('refund', row)"
          >
            退款处理
          </el-button>

          <el-button
            v-if="row.status === ORDER_STATUS.PENDING_PAYMENT"
            v-permission="'order:cancel'"
            link
            type="danger"
            :disabled="actionLoadingId === row.id"
            @click="emit('cancel', row)"
          >
            取消订单
          </el-button>
        </div>
      </template>
    </el-table-column>

    <template #empty>
      <el-empty
        v-if="!loading"
        :image-size="90"
        description="没有找到符合条件的订单"
      >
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
  ORDER_STATUS,
  canRefundOrder,
  getOrderStatusLabel,
  getOrderStatusType,
  getPaymentMethodLabel
} from '@/constants/order'
import UserAvatar from '@/views/user/components/UserAvatar.vue'
import ProductImage from '@/views/product/components/ProductImage.vue'

defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  hasFilters: { type: Boolean, default: false },
  actionLoadingId: { type: String, default: '' }
})

const emit = defineEmits([
  'detail',
  'logistics',
  'pay',
  'ship',
  'complete',
  'refund',
  'cancel',
  'reset-filters'
])

const rbacRevision = useRbacRevision()
const hasOrderActions = computed(() => {
  rbacRevision.value
  return hasAnyPermission([
    'order:view',
    'order:pay',
    'order:ship',
    'order:complete',
    'order:cancel',
    'order:refund'
  ])
})

function hasLogistics(row) {
  return Boolean(row.logistics?.trackingNo)
}
</script>

<style scoped lang="scss">
.order-table {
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
}

.order-no-cell,
.amount-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  strong {
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
    font-variant-numeric: tabular-nums;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    overflow: hidden;
    font-size: 11px;
    color: var(--zy-text-placeholder);
    font-variant-numeric: tabular-nums;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.amount-cell {
  align-items: flex-end;
}

.user-cell,
.item-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  &__meta {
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
      overflow: hidden;
      font-size: 11.5px;
      color: var(--zy-text-secondary);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.payment-text {
  font-size: 12.5px;
  color: var(--zy-text-regular);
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
    margin-left: 7px;
  }

  :deep(.el-button) {
    font-size: 12.5px;
  }
}

@media (max-width: 576px) {
  .order-table :deep(.cell) {
    padding: 0 10px;
  }
}
</style>
