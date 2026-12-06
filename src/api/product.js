import request from '@/utils/request'

export function getProductList(params) {
  return request.get('/products', { params })
}

export function checkProductCode(params) {
  return request.get('/products/check-code', { params })
}

export function createProduct(data) {
  return request.post('/products', data)
}

export function updateProduct(id, data) {
  return request.put(`/products/${id}`, data)
}

export function updateProductStatus(id, status) {
  return request.patch(`/products/${id}/status`, { status })
}

export function updateProductStock(id, stock) {
  return request.patch(`/products/${id}/stock`, { stock })
}

export function deleteProduct(id) {
  return request.delete(`/products/${id}`)
}

export function resetProducts() {
  return request.post('/products/reset')
}
