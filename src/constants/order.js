export const ORDER_STATUS = {
  PENDING_PAYMENT: 'pending_payment',
  PENDING_SHIPMENT: 'pending_shipment',
  SHIPPING: 'shipping',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
}

export const ORDER_STATUS_OPTIONS = [
  {
    label: '待付款',
    value: ORDER_STATUS.PENDING_PAYMENT,
    tagType: 'warning'
  },
  {
    label: '待发货',
    value: ORDER_STATUS.PENDING_SHIPMENT,
    tagType: 'primary'
  },
  {
    label: '运输中',
    value: ORDER_STATUS.SHIPPING,
    tagType: 'info'
  },
  {
    label: '已完成',
    value: ORDER_STATUS.COMPLETED,
    tagType: 'success'
  },
  {
    label: '已取消',
    value: ORDER_STATUS.CANCELLED,
    tagType: 'info'
  },
  {
    label: '已退款',
    value: ORDER_STATUS.REFUNDED,
    tagType: 'danger'
  }
]

const STATUS_MAP = ORDER_STATUS_OPTIONS.reduce((map, item) => {
  map[item.value] = item
  return map
}, {})

export const PAID_ORDER_STATUSES = [
  ORDER_STATUS.PENDING_SHIPMENT,
  ORDER_STATUS.SHIPPING,
  ORDER_STATUS.COMPLETED
]

export const REFUNDABLE_ORDER_STATUSES = [...PAID_ORDER_STATUSES]

export const PAYMENT_METHODS = [
  { label: '微信支付', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '余额支付', value: 'balance' }
]

export const LOGISTICS_COMPANIES = [
  '顺丰速运',
  '中通快递',
  '圆通速递',
  '京东物流',
  '韵达快递'
]

export const CANCEL_REASONS = [
  '超时未支付',
  '用户主动取消',
  '收货信息有误',
  '商品暂时缺货',
  '其他原因'
]

export const REFUND_REASONS = [
  '商品质量问题',
  '七天无理由退货',
  '商品与描述不符',
  '物流破损或丢件',
  '其他原因'
]

export function getOrderStatusLabel(status) {
  return STATUS_MAP[status]?.label || '未知状态'
}

export function getOrderStatusType(status) {
  return STATUS_MAP[status]?.tagType || 'info'
}

export function getPaymentMethodLabel(method) {
  return PAYMENT_METHODS.find((item) => item.value === method)?.label || '—'
}

export function canRefundOrder(status) {
  return REFUNDABLE_ORDER_STATUSES.includes(status)
}
