export const PRODUCT_CATEGORIES = [
  '数码配件',
  '智能穿戴',
  '电脑外设',
  '家用电器',
  '家居生活',
  '运动户外'
]

export const PRODUCT_STATUS = {
  ON_SALE: 'on_sale',
  OFF_SALE: 'off_sale'
}

export const PRODUCT_STATUS_OPTIONS = [
  { label: '在售', value: PRODUCT_STATUS.ON_SALE, tagType: 'success' },
  { label: '已下架', value: PRODUCT_STATUS.OFF_SALE, tagType: 'info' }
]

// 库存预警阈值：库存小于等于该值时判定为低库存，可按业务需要调整
export const LOW_STOCK_THRESHOLD = 10

export function getStatusLabel(status) {
  return status === PRODUCT_STATUS.ON_SALE ? '在售' : '已下架'
}

export function getStatusType(status) {
  return status === PRODUCT_STATUS.ON_SALE ? 'success' : 'info'
}

export function getStockState(stock, threshold = LOW_STOCK_THRESHOLD) {
  if (stock <= 0) {
    return { key: 'out', label: '缺货', type: 'danger' }
  }
  if (stock <= threshold) {
    return { key: 'low', label: '低库存', type: 'warning' }
  }
  return { key: 'normal', label: '库存充足', type: 'success' }
}
