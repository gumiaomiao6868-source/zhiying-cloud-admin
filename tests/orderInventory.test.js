import { beforeEach, describe, expect, it, vi } from 'vitest'

function createConfig(url = '') {
  return { url, headers: {} }
}

async function loadOrderAndProductModules() {
  const orderModule = await import('@/mock/modules/order')
  const productModule = await import('@/mock/modules/product')
  return { orderModule, productModule }
}

describe('订单与库存联动', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('确认收款扣减库存，退款后完整回补库存', async () => {
    const { orderModule, productModule } = await loadOrderAndProductModules()
    const pendingOrder = orderModule
      .listOrderRecords()
      .find((order) => order.status === 'pending_payment')
    expect(pendingOrder).toBeTruthy()

    const stockBefore = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    const quantities = new Map(pendingOrder.items.map((item) => [item.productId, item.quantity]))

    const paidOrder = orderModule.handleOrderMock({
      method: 'put',
      url: `/orders/${pendingOrder.id}/pay`,
      params: {},
      body: {},
      config: createConfig(`/orders/${pendingOrder.id}/pay`)
    })
    expect(paidOrder.status).toBe('pending_shipment')

    const stockAfterPayment = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    quantities.forEach((quantity, productId) => {
      expect(stockAfterPayment.get(productId)).toBe(stockBefore.get(productId) - quantity)
    })

    const refundedOrder = orderModule.handleOrderMock({
      method: 'put',
      url: `/orders/${pendingOrder.id}/refund`,
      params: {},
      body: { reason: '七天无理由退货', remark: '' },
      config: createConfig(`/orders/${pendingOrder.id}/refund`)
    })
    expect(refundedOrder.status).toBe('refunded')

    const stockAfterRefund = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    quantities.forEach((quantity, productId) => {
      expect(stockAfterRefund.get(productId)).toBe(stockBefore.get(productId))
    })

    const { readRbacState } = await import('@/utils/rbacStorage')
    const actions = readRbacState().logs.map((log) => log.action)
    expect(actions).toContain('order:pay')
    expect(actions).toContain('order:refund')
  })

  it('库存不足时拒绝确认收款，订单状态保持不变', async () => {
    const { orderModule, productModule } = await loadOrderAndProductModules()
    const pendingOrder = orderModule
      .listOrderRecords()
      .find((order) => order.status === 'pending_payment')
    expect(pendingOrder).toBeTruthy()

    const targetItem = pendingOrder.items[0]
    productModule.handleProductMock({
      method: 'patch',
      url: `/products/${targetItem.productId}/stock`,
      params: {},
      body: { stock: targetItem.quantity - 1 },
      config: createConfig(`/products/${targetItem.productId}/stock`)
    })

    const { readRbacState } = await import('@/utils/rbacStorage')
    const stockLog = readRbacState().logs.find((log) => log.action === 'product:stock')
    expect(stockLog).toMatchObject({
      module: 'product',
      moduleLabel: '商品管理',
      result: 'success'
    })
    expect(stockLog.detail).toContain('手动调整库存')

    expect(() =>
      orderModule.handleOrderMock({
        method: 'put',
        url: `/orders/${pendingOrder.id}/pay`,
        params: {},
        body: {},
        config: createConfig(`/orders/${pendingOrder.id}/pay`)
      })
    ).toThrow('库存不足')

    const currentOrder = orderModule
      .listOrderRecords()
      .find((order) => order.id === pendingOrder.id)
    expect(currentOrder.status).toBe('pending_payment')
    expect(currentOrder.paidAt).toBeNull()
  })

  it('批量扣减前先校验全部商品，避免部分扣减', async () => {
    const { productModule } = await loadOrderAndProductModules()
    const [firstProduct, secondProduct] = productModule.listProductRecords()
    expect(firstProduct).toBeTruthy()
    expect(secondProduct).toBeTruthy()

    productModule.handleProductMock({
      method: 'patch',
      url: `/products/${firstProduct.id}/stock`,
      params: {},
      body: { stock: 0 },
      config: createConfig(`/products/${firstProduct.id}/stock`)
    })
    const secondStockBefore = productModule
      .listProductRecords()
      .find((product) => product.id === secondProduct.id).stock

    expect(() =>
      productModule.deductOrderStock(
        [
          { productId: firstProduct.id, quantity: 1 },
          { productId: secondProduct.id, quantity: 1 }
        ],
        createConfig()
      )
    ).toThrow('库存不足')

    const secondStockAfter = productModule
      .listProductRecords()
      .find((product) => product.id === secondProduct.id).stock
    expect(secondStockAfter).toBe(secondStockBefore)
  })

  it('恢复初始订单时会回滚确认收款产生的库存扣减', async () => {
    const { orderModule, productModule } = await loadOrderAndProductModules()
    const pendingOrder = orderModule
      .listOrderRecords()
      .find((order) => order.status === 'pending_payment')
    expect(pendingOrder).toBeTruthy()

    const stockBefore = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )

    orderModule.handleOrderMock({
      method: 'put',
      url: `/orders/${pendingOrder.id}/pay`,
      params: {},
      body: {},
      config: createConfig(`/orders/${pendingOrder.id}/pay`)
    })

    orderModule.handleOrderMock({
      method: 'post',
      url: '/orders/reset',
      params: {},
      body: {},
      config: createConfig('/orders/reset')
    })

    const stockAfterReset = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    stockBefore.forEach((stock, productId) => {
      expect(stockAfterReset.get(productId)).toBe(stock)
    })

    const resetOrder = orderModule.listOrderRecords().find((order) => order.id === pendingOrder.id)
    expect(resetOrder.status).toBe('pending_payment')

    const { readRbacState } = await import('@/utils/rbacStorage')
    expect(readRbacState().logs.some((log) => log.action === 'order:reset')).toBe(true)
  })

  it('恢复初始订单时会撤销手动退款产生的库存回补', async () => {
    const { orderModule, productModule } = await loadOrderAndProductModules()
    const completedOrder = orderModule
      .listOrderRecords()
      .find((order) => order.status === 'completed')
    expect(completedOrder).toBeTruthy()

    const stockBefore = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    const quantities = new Map(completedOrder.items.map((item) => [item.productId, item.quantity]))

    orderModule.handleOrderMock({
      method: 'put',
      url: `/orders/${completedOrder.id}/refund`,
      params: {},
      body: { reason: '商品质量问题', remark: '' },
      config: createConfig(`/orders/${completedOrder.id}/refund`)
    })

    const stockAfterRefund = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    quantities.forEach((quantity, productId) => {
      expect(stockAfterRefund.get(productId)).toBe(stockBefore.get(productId) + quantity)
    })

    orderModule.handleOrderMock({
      method: 'post',
      url: '/orders/reset',
      params: {},
      body: {},
      config: createConfig('/orders/reset')
    })

    const stockAfterReset = new Map(
      productModule.listProductRecords().map((product) => [product.id, product.stock])
    )
    stockBefore.forEach((stock, productId) => {
      expect(stockAfterReset.get(productId)).toBe(stock)
    })
  })
})
