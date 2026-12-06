<template>
  <div class="order-steps">
    <el-steps
      v-if="!isTerminal"
      :active="activeStep"
      :process-status="isCompleted ? 'success' : 'process'"
      finish-status="success"
      align-center
    >
      <el-step title="提交订单" />
      <el-step title="确认付款" />
      <el-step title="商家发货" />
      <el-step title="交易完成" />
    </el-steps>

    <el-alert
      v-else
      :type="order.status === 'refunded' ? 'error' : 'info'"
      :title="order.status === 'refunded' ? '该订单已完成退款' : '该订单已取消'"
      :description="terminalDescription"
      :closable="false"
      show-icon
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ORDER_STATUS, getOrderStatusLabel } from '@/constants/order'
import { formatCurrency, formatDateTime } from '@/utils/format'

const props = defineProps({
  order: { type: Object, required: true }
})

const isCompleted = computed(() => props.order.status === ORDER_STATUS.COMPLETED)
const isTerminal = computed(() =>
  [ORDER_STATUS.CANCELLED, ORDER_STATUS.REFUNDED].includes(props.order.status)
)

const activeStep = computed(() => {
  const map = {
    [ORDER_STATUS.PENDING_PAYMENT]: 1,
    [ORDER_STATUS.PENDING_SHIPMENT]: 2,
    [ORDER_STATUS.SHIPPING]: 3,
    [ORDER_STATUS.COMPLETED]: 4
  }
  return map[props.order.status] || 1
})

const terminalDescription = computed(() => {
  const order = props.order
  if (order.status === ORDER_STATUS.REFUNDED) {
    const time = order.refundedAt ? `，处理时间 ${formatDateTime(order.refundedAt)}` : ''
    return `退款金额 ${formatCurrency(order.refundAmount || order.payAmount)}，原因：${
      order.refundReason || '—'
    }${time}。`
  }
  const time = order.cancelledAt ? `，取消时间 ${formatDateTime(order.cancelledAt)}` : ''
  return `当前状态：${getOrderStatusLabel(order.status)}，原因：${
    order.cancelReason || '—'
  }${time}。`
})
</script>

<style scoped lang="scss">
.order-steps {
  padding: 18px 8px;
  background: #fbfcff;
  border: 1px solid #e9effa;
  border-radius: var(--zy-radius-md);

  :deep(.el-step__title) {
    font-size: 12.5px;
  }

  :deep(.el-alert) {
    border-radius: 8px;
  }
}
</style>
