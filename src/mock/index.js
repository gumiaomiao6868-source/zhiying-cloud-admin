import { handleUserMock } from './modules/user'
import { handleProductMock } from './modules/product'
import { handleOrderMock } from './modules/order'
import { handleRoleMock } from './modules/role'
import { handleUserRoleMock } from './modules/userRole'
import { handleOperationLogMock } from './modules/operationLog'
import { handleAuthMock } from './modules/auth'
import { handleDashboardMock } from './modules/dashboard'
import { assertMockPermission } from './permission'

const ms = (value) => new Promise((resolve) => setTimeout(resolve, value))

export default async function handleMock(config) {
  const method = (config.method || 'get').toLowerCase()
  const url = (config.url || '').split('?')[0]
  let body = config.data
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = {}
    }
  }
  body = body || {}

  await ms(300 + Math.random() * 350)

  const authResult = handleAuthMock({ method, url, body, config })
  if (authResult !== undefined) {
    return authResult
  }

  assertMockPermission(config, method, url)

  const dashboardResult = handleDashboardMock({ method, url })
  if (dashboardResult !== undefined) {
    return dashboardResult
  }

  const userResult = handleUserMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (userResult !== undefined) {
    return userResult
  }

  const productResult = handleProductMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (productResult !== undefined) {
    return productResult
  }

  const orderResult = handleOrderMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (orderResult !== undefined) {
    return orderResult
  }

  const roleResult = handleRoleMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (roleResult !== undefined) {
    return roleResult
  }

  const userRoleResult = handleUserRoleMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (userRoleResult !== undefined) {
    return userRoleResult
  }

  const operationLogResult = handleOperationLogMock({
    method,
    url,
    params: config.params || {},
    body,
    config
  })
  if (operationLogResult !== undefined) {
    return operationLogResult
  }

  const error = new Error(`Mock 接口不存在：${method.toUpperCase()} ${url}`)
  error.config = config
  error.response = { status: 404, data: { message: error.message }, config }
  throw error
}
