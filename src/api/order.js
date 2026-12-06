import request from '@/utils/request'

export function getOrderList(params) {
  return request.get('/orders', { params })
}

export function confirmOrderPayment(id) {
  return request.patch(`/orders/${id}/pay`)
}

export function shipOrder(id, data) {
  return request.patch(`/orders/${id}/ship`, data)
}

export function completeOrder(id) {
  return request.patch(`/orders/${id}/complete`)
}

export function cancelOrder(id, data) {
  return request.patch(`/orders/${id}/cancel`, data)
}

export function refundOrder(id, data) {
  return request.patch(`/orders/${id}/refund`, data)
}

export function resetOrders() {
  return request.post('/orders/reset')
}
