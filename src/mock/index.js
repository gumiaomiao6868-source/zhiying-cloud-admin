import { handleUserMock } from './modules/user'
import { handleProductMock } from './modules/product'
import { handleOrderMock } from './modules/order'
import { handleRoleMock } from './modules/role'
import { handleUserRoleMock } from './modules/userRole'
import { handleOperationLogMock } from './modules/operationLog'
import { handleAuthMock } from './modules/auth'
import { assertMockPermission } from './permission'

const ms = (value) => new Promise((resolve) => setTimeout(resolve, value))

function buildTrend() {
  const weekDates = ['11-29', '11-30', '12-01', '12-02', '12-03', '12-04', '12-05']
  const weekSales = [128600, 146500, 132800, 168200, 154600, 189400, 205800]
  const weekOrders = [420, 486, 451, 562, 518, 634, 689]

  const monthDates = []
  const monthSales = []
  const monthOrders = []
  const today = new Date()
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    monthDates.push(`${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    const wave = Math.sin((29 - i) / 3.2) * 18000
    const base = 118000 + (29 - i) * 2400
    monthSales.push(Math.round(base + wave + ((29 - i) % 4) * 3200))
    monthOrders.push(Math.round(380 + (29 - i) * 7 + Math.cos((29 - i) / 2.6) * 45))
  }

  return {
    week: { dates: weekDates, sales: weekSales, orders: weekOrders },
    month: { dates: monthDates, sales: monthSales, orders: monthOrders }
  }
}

const overview = {
  stats: [
    {
      key: 'users',
      title: '用户总数',
      value: 28456,
      trend: 12.4,
      trendLabel: '较上周',
      icon: 'User',
      color: 'blue',
      spark: [32, 38, 35, 44, 41, 52, 58, 62]
    },
    {
      key: 'products',
      title: '商品总数',
      value: 3582,
      trend: 5.2,
      trendLabel: '较上周',
      icon: 'Goods',
      color: 'green',
      spark: [40, 42, 39, 46, 44, 48, 51, 54]
    },
    {
      key: 'orders',
      title: '订单总数',
      value: 12840,
      trend: -2.1,
      trendLabel: '较上周',
      icon: 'Tickets',
      color: 'orange',
      spark: [58, 55, 60, 52, 49, 54, 50, 47]
    },
    {
      key: 'sales',
      title: '总销售额',
      value: 2864520,
      trend: 18.7,
      trendLabel: '较上周',
      icon: 'Wallet',
      color: 'purple',
      spark: [30, 36, 34, 42, 48, 45, 55, 61]
    }
  ],
  salesTrend: buildTrend(),
  orderStatus: [
    { name: '已完成', value: 7640, color: '#1f4ed8' },
    { name: '待发货', value: 2180, color: '#3fa9f5' },
    { name: '运输中', value: 1560, color: '#22c1a3' },
    { name: '待付款', value: 980, color: '#f5a623' },
    { name: '已取消', value: 480, color: '#c3cad8' }
  ],
  hotProducts: [
    {
      id: 1,
      name: '无线蓝牙降噪耳机 Air Pro',
      category: '数码配件',
      sales: 2846,
      revenue: 568900,
      growth: 18.2
    },
    {
      id: 2,
      name: '智能运动手环 Pro 5',
      category: '智能穿戴',
      sales: 2310,
      revenue: 346500,
      growth: 12.6
    },
    {
      id: 3,
      name: '便携无线榨汁杯',
      category: '家居生活',
      sales: 1968,
      revenue: 157440,
      growth: 9.4
    },
    {
      id: 4,
      name: '机械键盘 K87 三模版',
      category: '电脑外设',
      sales: 1724,
      revenue: 430600,
      growth: -3.2
    },
    {
      id: 5,
      name: '智能空气炸锅 4.5L',
      category: '家用电器',
      sales: 1543,
      revenue: 354890,
      growth: 6.8
    }
  ],
  lastUpdated: new Date().toISOString()
}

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

  if (method === 'get' && url === '/dashboard/overview') {
    return JSON.parse(JSON.stringify(overview))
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
