import { ORDER_STATUS, ORDER_STATUS_OPTIONS, PAID_ORDER_STATUSES } from '@/constants/order'

const PAID_STATUS_SET = new Set(PAID_ORDER_STATUSES)

const STATUS_COLORS = {
  [ORDER_STATUS.PENDING_PAYMENT]: '#f5a623',
  [ORDER_STATUS.PENDING_SHIPMENT]: '#3fa9f5',
  [ORDER_STATUS.SHIPPING]: '#22c1a3',
  [ORDER_STATUS.COMPLETED]: '#1f4ed8',
  [ORDER_STATUS.CANCELLED]: '#c3cad8',
  [ORDER_STATUS.REFUNDED]: '#ef5b65'
}

function round(value, precision = 2) {
  const factor = 10 ** precision
  return Math.round((value + Number.EPSILON) * factor) / factor
}

function toDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value)
  }
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function getDayKey(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function getShortDayKey(date) {
  return getDayKey(date).slice(5)
}

function createDayWindow(referenceDate, days) {
  const start = addDays(startOfDay(referenceDate), -(days - 1))
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(start, index)
    return { key: getDayKey(date), label: getShortDayKey(date) }
  })
}

function getLatestDate(records, field) {
  return records.reduce((latest, record) => {
    const date = toDate(record?.[field])
    if (!date) return latest
    return !latest || date > latest ? date : latest
  }, null)
}

function resolveReferenceDate(now, orders) {
  const nowDate = toDate(now) || new Date()
  const latestOrderDate = getLatestDate(orders, 'createdAt')
  if (!latestOrderDate) return nowDate

  const recentStart = addDays(startOfDay(nowDate), -29)
  return latestOrderDate >= recentStart ? nowDate : latestOrderDate
}

function createIndexMap(window) {
  return new Map(window.map((item, index) => [item.key, index]))
}

function buildCountSeries(records, getDate, window, indexMap) {
  const values = Array(window.length).fill(0)
  records.forEach((record) => {
    const date = getDate(record)
    if (!date) return
    const index = indexMap.get(getDayKey(date))
    if (index !== undefined) values[index] += 1
  })
  return values
}

function buildAmountSeries(records, getDate, getAmount, window, indexMap) {
  const values = Array(window.length).fill(0)
  records.forEach((record) => {
    const date = getDate(record)
    if (!date) return
    const index = indexMap.get(getDayKey(date))
    if (index === undefined) return
    const amount = Number(getAmount(record))
    if (Number.isFinite(amount)) values[index] += amount
  })
  return values.map((value) => round(value))
}

function calculateGrowth(series) {
  const current = series.slice(-7).reduce((sum, value) => sum + value, 0)
  const previous = series.slice(-14, -7).reduce((sum, value) => sum + value, 0)
  if (previous === 0) return current > 0 ? 100 : 0
  return round(((current - previous) / previous) * 100, 1)
}

function getPaidDate(order) {
  return toDate(order.paidAt) || toDate(order.createdAt)
}

function isPaidOrder(order) {
  return PAID_STATUS_SET.has(order.status)
}

function buildOrderStatus(monthOrders) {
  return ORDER_STATUS_OPTIONS.map((option) => ({
    name: option.label,
    value: monthOrders.filter((order) => order.status === option.value).length,
    color: STATUS_COLORS[option.value]
  }))
}

function buildHotProducts(paidMonthOrders, currentPeriodKeys, previousPeriodKeys) {
  const productMap = new Map()

  paidMonthOrders.forEach((order) => {
    const paidDate = getPaidDate(order)
    if (!paidDate) return
    const paidKey = getDayKey(paidDate)
    const period = currentPeriodKeys.has(paidKey)
      ? 'current'
      : previousPeriodKeys.has(paidKey)
        ? 'previous'
        : 'earlier'

    if (!Array.isArray(order.items)) return
    order.items.forEach((item) => {
      const quantity = Number(item.quantity)
      const subtotal = Number(item.subtotal)
      if (
        typeof item.productId !== 'string' ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(subtotal)
      ) {
        return
      }

      if (!productMap.has(item.productId)) {
        productMap.set(item.productId, {
          id: item.productId,
          name: item.name,
          category: item.category,
          sales: 0,
          revenue: 0,
          currentSales: 0,
          previousSales: 0
        })
      }

      const product = productMap.get(item.productId)
      product.sales += quantity
      product.revenue += subtotal
      if (period === 'current') product.currentSales += quantity
      if (period === 'previous') product.previousSales += quantity
    })
  })

  return Array.from(productMap.values())
    .map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      sales: product.sales,
      revenue: round(product.revenue),
      growth:
        product.previousSales === 0
          ? product.currentSales > 0
            ? 100
            : 0
          : round(((product.currentSales - product.previousSales) / product.previousSales) * 100, 1)
    }))
    .sort((left, right) => right.sales - left.sales || right.revenue - left.revenue)
    .slice(0, 5)
}

export function buildDashboardOverview({
  users = [],
  products = [],
  orders = [],
  now = new Date()
} = {}) {
  const safeUsers = Array.isArray(users) ? users : []
  const safeProducts = Array.isArray(products) ? products : []
  const safeOrders = Array.isArray(orders) ? orders : []
  const referenceDate = resolveReferenceDate(now, safeOrders)

  const monthWindow = createDayWindow(referenceDate, 30)
  const monthIndexMap = createIndexMap(monthWindow)
  const weekWindow = monthWindow.slice(-7)
  const monthKeySet = new Set(monthWindow.map((item) => item.key))
  const currentPeriodKeys = new Set(weekWindow.map((item) => item.key))
  const previousPeriodKeys = new Set(monthWindow.slice(-14, -7).map((item) => item.key))

  const userSeries = buildCountSeries(
    safeUsers,
    (user) => toDate(user.registeredAt),
    monthWindow,
    monthIndexMap
  )
  const productSeries = buildCountSeries(
    safeProducts,
    (product) => toDate(product.createdAt),
    monthWindow,
    monthIndexMap
  )
  const orderSeries = buildCountSeries(
    safeOrders,
    (order) => toDate(order.createdAt),
    monthWindow,
    monthIndexMap
  )
  const paidOrders = safeOrders.filter(isPaidOrder)
  const salesSeries = buildAmountSeries(
    paidOrders,
    getPaidDate,
    (order) => order.payAmount,
    monthWindow,
    monthIndexMap
  )

  const monthOrders = safeOrders.filter((order) => {
    const createdDate = toDate(order.createdAt)
    return createdDate && monthKeySet.has(getDayKey(createdDate))
  })
  const paidMonthOrders = paidOrders.filter((order) => {
    const paidDate = getPaidDate(order)
    return paidDate && monthKeySet.has(getDayKey(paidDate))
  })

  const totalSales = round(
    paidOrders.reduce((sum, order) => {
      const amount = Number(order.payAmount)
      return Number.isFinite(amount) ? sum + amount : sum
    }, 0)
  )

  const labels = monthWindow.map((item) => item.label)

  return {
    stats: [
      {
        key: 'users',
        title: '用户总数',
        value: safeUsers.length,
        trend: calculateGrowth(userSeries),
        trendLabel: '较前 7 天',
        icon: 'User',
        color: 'blue',
        spark: userSeries.slice(-8)
      },
      {
        key: 'products',
        title: '商品总数',
        value: safeProducts.length,
        trend: calculateGrowth(productSeries),
        trendLabel: '较前 7 天',
        icon: 'Goods',
        color: 'green',
        spark: productSeries.slice(-8)
      },
      {
        key: 'orders',
        title: '订单总数',
        value: safeOrders.length,
        trend: calculateGrowth(orderSeries),
        trendLabel: '较前 7 天',
        icon: 'Tickets',
        color: 'orange',
        spark: orderSeries.slice(-8)
      },
      {
        key: 'sales',
        title: '总销售额',
        value: totalSales,
        trend: calculateGrowth(salesSeries),
        trendLabel: '较前 7 天',
        icon: 'Wallet',
        color: 'purple',
        spark: salesSeries.slice(-8)
      }
    ],
    salesTrend: {
      week: {
        dates: labels.slice(-7),
        sales: salesSeries.slice(-7),
        orders: orderSeries.slice(-7)
      },
      month: {
        dates: labels,
        sales: salesSeries,
        orders: orderSeries
      }
    },
    orderStatus: buildOrderStatus(monthOrders),
    hotProducts: buildHotProducts(paidMonthOrders, currentPeriodKeys, previousPeriodKeys),
    lastUpdated: new Date().toISOString()
  }
}
