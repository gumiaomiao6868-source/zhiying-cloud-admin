import { describe, expect, it } from 'vitest'
import { ORDER_STATUS } from '@/constants/order'
import { buildDashboardOverview } from '@/mock/dashboardAggregation'

const NOW = new Date(2026, 11, 15, 12, 0, 0)

function dateBefore(days, hour = 10) {
  const date = new Date(NOW)
  date.setDate(date.getDate() - days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

function createOrder({ id, status, createdDaysAgo, paidDaysAgo, payAmount, items }) {
  return {
    id,
    status,
    payAmount,
    createdAt: dateBefore(createdDaysAgo),
    paidAt: paidDaysAgo === null ? null : dateBefore(paidDaysAgo),
    items
  }
}

describe('buildDashboardOverview', () => {
  it('根据用户、商品和订单计算一致的看板指标', () => {
    const users = [
      { id: 'U1', registeredAt: dateBefore(1) },
      { id: 'U2', registeredAt: dateBefore(40) }
    ]
    const products = [
      {
        id: 'P1',
        createdAt: dateBefore(2),
        category: '数码配件'
      },
      {
        id: 'P2',
        createdAt: dateBefore(45),
        category: '电脑外设'
      }
    ]
    const orders = [
      createOrder({
        id: 'O1',
        status: ORDER_STATUS.PENDING_PAYMENT,
        createdDaysAgo: 0,
        paidDaysAgo: null,
        payAmount: 100,
        items: [
          {
            productId: 'P1',
            name: '蓝牙耳机',
            category: '数码配件',
            quantity: 1,
            subtotal: 100
          }
        ]
      }),
      createOrder({
        id: 'O2',
        status: ORDER_STATUS.PENDING_SHIPMENT,
        createdDaysAgo: 0,
        paidDaysAgo: 0,
        payAmount: 200,
        items: [
          {
            productId: 'P1',
            name: '蓝牙耳机',
            category: '数码配件',
            quantity: 2,
            subtotal: 200
          }
        ]
      }),
      createOrder({
        id: 'O3',
        status: ORDER_STATUS.COMPLETED,
        createdDaysAgo: 10,
        paidDaysAgo: 10,
        payAmount: 80,
        items: [
          {
            productId: 'P2',
            name: '机械键盘',
            category: '电脑外设',
            quantity: 1,
            subtotal: 80
          }
        ]
      }),
      createOrder({
        id: 'O4',
        status: ORDER_STATUS.REFUNDED,
        createdDaysAgo: 1,
        paidDaysAgo: 1,
        payAmount: 60,
        items: [
          {
            productId: 'P2',
            name: '机械键盘',
            category: '电脑外设',
            quantity: 1,
            subtotal: 60
          }
        ]
      })
    ]

    const overview = buildDashboardOverview({ users, products, orders, now: NOW })
    const statMap = Object.fromEntries(overview.stats.map((item) => [item.key, item]))

    expect(statMap.users.value).toBe(2)
    expect(statMap.products.value).toBe(2)
    expect(statMap.orders.value).toBe(4)
    expect(statMap.sales.value).toBe(280)
    expect(statMap.sales.trendLabel).toBe('较前 7 天')

    expect(overview.salesTrend.week.dates).toHaveLength(7)
    expect(overview.salesTrend.month.dates).toHaveLength(30)
    expect(overview.salesTrend.week.sales.reduce((sum, value) => sum + value, 0)).toBe(200)
    expect(overview.salesTrend.month.sales.reduce((sum, value) => sum + value, 0)).toBe(280)
    expect(overview.salesTrend.week.orders.reduce((sum, value) => sum + value, 0)).toBe(3)

    const statusMap = Object.fromEntries(
      overview.orderStatus.map((item) => [item.name, item.value])
    )
    expect(statusMap).toEqual({
      待付款: 1,
      待发货: 1,
      运输中: 0,
      已完成: 1,
      已取消: 0,
      已退款: 1
    })

    expect(overview.hotProducts).toHaveLength(2)
    expect(overview.hotProducts[0]).toMatchObject({
      id: 'P1',
      sales: 2,
      revenue: 200,
      growth: 100
    })
    expect(overview.hotProducts[1]).toMatchObject({
      id: 'P2',
      sales: 1,
      revenue: 80
    })
  })

  it('没有业务数据时返回可安全渲染的空指标', () => {
    const overview = buildDashboardOverview({ now: NOW })
    const [users, products, orders, sales] = overview.stats

    expect(users.value).toBe(0)
    expect(products.value).toBe(0)
    expect(orders.value).toBe(0)
    expect(sales.value).toBe(0)
    expect(overview.hotProducts).toEqual([])
    expect(overview.orderStatus.every((item) => item.value === 0)).toBe(true)
    expect(overview.salesTrend.month.sales.every((value) => value === 0)).toBe(true)
  })
})
