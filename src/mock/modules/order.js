import {
  CANCEL_REASONS,
  LOGISTICS_COMPANIES,
  ORDER_STATUS,
  PAID_ORDER_STATUSES,
  PAYMENT_METHODS,
  REFUND_REASONS,
  REFUNDABLE_ORDER_STATUSES
} from '@/constants/order'
import { LOG_ACTIONS, LOG_MODULES } from '@/constants/permission'
import { recordOperationLog } from '@/utils/operationLog'
import { deductOrderStock, reconcileOrderStockEffects, restoreOrderStock } from './product'

const STORAGE_KEY = 'zhiying:order-records'
const CORRUPT_BACKUP_KEY = `${STORAGE_KEY}:corrupt-backup`

let pendingCorruptRaw = null
let pendingCorruptCount = null
let shouldPersistStoredOrders = false

const USER_SNAPSHOTS = [
  {
    id: 'U10001',
    name: '陈嘉禾',
    phone: '13800138001',
    region: '广东省 深圳市 南山区',
    address: '科技园南路 88 号 3 栋 1201'
  },
  {
    id: 'U10002',
    name: '周予安',
    phone: '13900139002',
    region: '上海市 上海市 徐汇区',
    address: '漕溪北路 45 号 2 单元 802'
  },
  {
    id: 'U10003',
    name: '苏晚晴',
    phone: '13700137003',
    region: '浙江省 杭州市 西湖区',
    address: '文三路 108 号 5 幢 601'
  },
  {
    id: 'U10004',
    name: '顾承泽',
    phone: '15900159004',
    region: '北京市 北京市 朝阳区',
    address: '望京街 10 号院 6 号楼 1503'
  },
  {
    id: 'U10006',
    name: '江听澜',
    phone: '18800188006',
    region: '江苏省 南京市 鼓楼区',
    address: '中山北路 188 号 4 单元 502'
  },
  {
    id: 'U10007',
    name: '许南乔',
    phone: '13500135007',
    region: '四川省 成都市 武侯区',
    address: '天府大道北段 1700 号 8 栋 901'
  },
  {
    id: 'U10008',
    name: '唐予川',
    phone: '18600186008',
    region: '湖北省 武汉市 洪山区',
    address: '珞喻路 152 号 3 栋 1102'
  },
  {
    id: 'U10009',
    name: '韩清越',
    phone: '13200132009',
    region: '福建省 厦门市 思明区',
    address: '湖滨南路 62 号 2 号楼 703'
  },
  {
    id: 'U10010',
    name: '陆时安',
    phone: '18700187010',
    region: '山东省 青岛市 市南区',
    address: '香港中路 76 号 1 单元 1602'
  },
  {
    id: 'U10011',
    name: '温以宁',
    phone: '13100131011',
    region: '湖南省 长沙市 岳麓区',
    address: '麓山南路 299 号 5 栋 402'
  },
  {
    id: 'U10012',
    name: '程亦舟',
    phone: '15800158012',
    region: '陕西省 西安市 雁塔区',
    address: '科技路 48 号 3 幢 1005'
  },
  {
    id: 'U10014',
    name: '傅砚辞',
    phone: '18900189014',
    region: '辽宁省 大连市 沙河口区',
    address: '中山路 425 号 2 单元 802'
  },
  {
    id: 'U10015',
    name: '谢云舒',
    phone: '13300133015',
    region: '重庆市 重庆市 渝北区',
    address: '金开大道 100 号 7 栋 1203'
  },
  {
    id: 'U10016',
    name: '白景行',
    phone: '15500155016',
    region: '河南省 郑州市 金水区',
    address: '农业路 18 号 4 号楼 601'
  },
  {
    id: 'U10019',
    name: '罗一诺',
    phone: '18500185019',
    region: '安徽省 合肥市 蜀山区',
    address: '长江西路 689 号 9 栋 802'
  },
  {
    id: 'U10020',
    name: '段清和',
    phone: '13400134020',
    region: '江西省 南昌市 红谷滩区',
    address: '红谷中大道 998 号 3 栋 1101'
  }
]

const PRODUCT_SNAPSHOTS = [
  {
    id: 'P10001',
    name: '无线蓝牙降噪耳机 Air Pro',
    image: '/products/headphones.svg',
    category: '数码配件',
    price: 399
  },
  {
    id: 'P10002',
    name: '便携蓝牙音箱 Mini Boom',
    image: '/products/speaker.svg',
    category: '数码配件',
    price: 199
  },
  {
    id: 'P10003',
    name: '65W 氮化镓快充充电器',
    image: '/products/box.svg',
    category: '数码配件',
    price: 129
  },
  {
    id: 'P10005',
    name: '磁吸无线充电宝 10000mAh',
    image: '/products/box.svg',
    category: '数码配件',
    price: 169
  },
  {
    id: 'P10007',
    name: '智能运动手环 Pro 5',
    image: '/products/band.svg',
    category: '智能穿戴',
    price: 249
  },
  {
    id: 'P10008',
    name: '城市智能手表 S2',
    image: '/products/watch.svg',
    category: '智能穿戴',
    price: 1099
  },
  {
    id: 'P10012',
    name: '智能手环青春版',
    image: '/products/band.svg',
    category: '智能穿戴',
    price: 149
  },
  {
    id: 'P10013',
    name: '机械键盘 K87 三模版',
    image: '/products/keyboard.svg',
    category: '电脑外设',
    price: 329
  },
  {
    id: 'P10014',
    name: '轻量化无线游戏鼠标 M6',
    image: '/products/mouse.svg',
    category: '电脑外设',
    price: 199
  },
  {
    id: 'P10019',
    name: '智能空气炸锅 4.5L',
    image: '/products/airfryer.svg',
    category: '家用电器',
    price: 299
  },
  {
    id: 'P10020',
    name: '便携无线榨汁杯',
    image: '/products/blender.svg',
    category: '家用电器',
    price: 99
  },
  {
    id: 'P10025',
    name: '护眼智能台灯 Pro',
    image: '/products/lamp.svg',
    category: '家居生活',
    price: 199
  },
  {
    id: 'P10031',
    name: '可调节哑铃套装 20kg',
    image: '/products/sports.svg',
    category: '运动户外',
    price: 299
  },
  {
    id: 'P10032',
    name: '城市通勤双肩包',
    image: '/products/bag.svg',
    category: '运动户外',
    price: 239
  },
  {
    id: 'P10036',
    name: '智能跳绳计数器',
    image: '/products/sports.svg',
    category: '运动户外',
    price: 69
  }
]

const STATUS_PLAN_COUNTS = [
  [ORDER_STATUS.PENDING_PAYMENT, 5],
  [ORDER_STATUS.PENDING_SHIPMENT, 8],
  [ORDER_STATUS.SHIPPING, 7],
  [ORDER_STATUS.COMPLETED, 13],
  [ORDER_STATUS.CANCELLED, 4],
  [ORDER_STATUS.REFUNDED, 3]
]

function createStatusPlan() {
  const plan = STATUS_PLAN_COUNTS.flatMap(([status, count]) => Array(count).fill(status))
  let seed = 20251205
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = plan.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[plan[i], plan[j]] = [plan[j], plan[i]]
  }
  return plan
}

const DATE_BASE = new Date()
DATE_BASE.setHours(10, 30, 0, 0)
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

function addTime(time, amount) {
  return new Date(time.getTime() + amount).toISOString()
}

function formatDateKey(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
}

function createSeedOrders() {
  const statusPlan = createStatusPlan()

  return statusPlan.map((status, index) => {
    const user = USER_SNAPSHOTS[(index * 7) % USER_SNAPSHOTS.length]
    const createdAt = new Date(DATE_BASE.getTime() - (index * 17 + (index % 4) * 5) * HOUR)

    const itemCount = 1 + (index % 3)
    const items = []
    for (let offset = 0; offset < itemCount; offset += 1) {
      const product = PRODUCT_SNAPSHOTS[(index * 4 + offset * 5) % PRODUCT_SNAPSHOTS.length]
      if (items.some((item) => item.productId === product.id)) continue
      const quantity = 1 + ((index + offset) % 3)
      items.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        category: product.category,
        price: product.price,
        quantity,
        subtotal: product.price * quantity
      })
    }

    const goodsAmount = items.reduce((sum, item) => sum + item.subtotal, 0)
    const freight = goodsAmount >= 199 ? 0 : 10
    const discount = index % 7 === 0 ? 20 : index % 5 === 0 ? 10 : 0
    const payAmount = Math.round((goodsAmount + freight - discount) * 100) / 100
    const isPaid = status !== ORDER_STATUS.PENDING_PAYMENT && status !== ORDER_STATUS.CANCELLED
    const hasLogistics = [
      ORDER_STATUS.SHIPPING,
      ORDER_STATUS.COMPLETED,
      ORDER_STATUS.REFUNDED
    ].includes(status)

    const paidAt = isPaid ? addTime(createdAt, 8 * MINUTE) : null
    const shippedAt = hasLogistics ? addTime(new Date(paidAt), 5 * HOUR) : null
    const completedAt =
      status === ORDER_STATUS.COMPLETED ? addTime(new Date(shippedAt), 52 * HOUR) : null
    const cancelledAt = status === ORDER_STATUS.CANCELLED ? addTime(createdAt, 25 * MINUTE) : null
    const refundedAt =
      status === ORDER_STATUS.REFUNDED ? addTime(new Date(shippedAt), 30 * HOUR) : null

    const logistics = hasLogistics
      ? {
          company: LOGISTICS_COMPANIES[index % LOGISTICS_COMPANIES.length],
          trackingNo: `${['SF', 'ZT', 'YT', 'JD', 'YD'][index % 5]}${202512050000 + index}`,
          shippedAt
        }
      : null

    return {
      id: `O${10001 + index}`,
      orderNo: `ZY${formatDateKey(createdAt)}${String(1001 + index).padStart(4, '0')}`,
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      items,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      goodsAmount: Math.round(goodsAmount * 100) / 100,
      freight,
      discount,
      payAmount,
      paymentMethod: PAYMENT_METHODS[index % PAYMENT_METHODS.length].value,
      status,
      receiver: {
        name: user.name,
        phone: user.phone,
        region: user.region,
        address: user.address
      },
      logistics,
      remark: index % 6 === 0 ? '请在工作日送达，谢谢。' : '',
      createdAt: createdAt.toISOString(),
      paidAt,
      shippedAt,
      completedAt,
      cancelledAt,
      cancelReason:
        status === ORDER_STATUS.CANCELLED ? `${CANCEL_REASONS[index % CANCEL_REASONS.length]}` : '',
      refundedAt,
      refundReason:
        status === ORDER_STATUS.REFUNDED ? `${REFUND_REASONS[index % REFUND_REASONS.length]}` : '',
      refundAmount: status === ORDER_STATUS.REFUNDED ? payAmount : 0,
      stockEffect: 'none',
      updatedAt:
        refundedAt || completedAt || shippedAt || cancelledAt || paidAt || createdAt.toISOString()
    }
  })
}

function isStoredOrderValid(order) {
  return (
    order &&
    typeof order === 'object' &&
    typeof order.id === 'string' &&
    /^O\d+$/.test(order.id) &&
    typeof order.orderNo === 'string' &&
    /^ZY\d{12}$/.test(order.orderNo) &&
    typeof order.userId === 'string' &&
    /^U\d+$/.test(order.userId) &&
    typeof order.userName === 'string' &&
    typeof order.userPhone === 'string' &&
    Array.isArray(order.items) &&
    order.items.length > 0 &&
    order.items.every(
      (item) =>
        item &&
        typeof item.productId === 'string' &&
        /^P\d+$/.test(item.productId) &&
        typeof item.name === 'string' &&
        typeof item.image === 'string' &&
        typeof item.category === 'string' &&
        Number.isFinite(item.price) &&
        item.price > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.subtotal) &&
        item.subtotal >= 0
    ) &&
    Number.isInteger(order.totalQuantity) &&
    order.totalQuantity > 0 &&
    Number.isFinite(order.goodsAmount) &&
    order.goodsAmount >= 0 &&
    Number.isFinite(order.freight) &&
    order.freight >= 0 &&
    Number.isFinite(order.discount) &&
    order.discount >= 0 &&
    Number.isFinite(order.payAmount) &&
    order.payAmount >= 0 &&
    Object.values(ORDER_STATUS).includes(order.status) &&
    order.receiver &&
    typeof order.receiver.name === 'string' &&
    typeof order.receiver.phone === 'string' &&
    typeof order.receiver.region === 'string' &&
    typeof order.receiver.address === 'string' &&
    (order.logistics === null ||
      (order.logistics &&
        typeof order.logistics.company === 'string' &&
        typeof order.logistics.trackingNo === 'string')) &&
    typeof order.createdAt === 'string' &&
    !Number.isNaN(new Date(order.createdAt).getTime())
  )
}

function backupRawRecords(raw, reason, invalidCount) {
  try {
    window.localStorage.setItem(
      CORRUPT_BACKUP_KEY,
      JSON.stringify({
        backedUpAt: new Date().toISOString(),
        storageKey: STORAGE_KEY,
        reason,
        invalidCount,
        payload: raw
      })
    )
    return CORRUPT_BACKUP_KEY
  } catch {
    return ''
  }
}

function recordCorruptData(raw, reason, invalidCount, message) {
  const backupKey = backupRawRecords(raw, reason, invalidCount)
  const countText = invalidCount === null ? '非法记录数量未知' : `非法记录 ${invalidCount} 条`

  if (backupKey) {
    shouldPersistStoredOrders = true
    console.warn(`[${STORAGE_KEY}] ${message}，${countText}；原始数据已备份到 ${backupKey}。`)
    return true
  }

  pendingCorruptRaw = raw
  pendingCorruptCount = invalidCount
  console.warn(
    `[${STORAGE_KEY}] ${message}，${countText}；原始数据备份失败。为避免覆盖原始数据，本次不写入主存储，当前会话使用可用数据。`
  )
  return false
}

function readStoredOrders() {
  let raw
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    console.warn(
      `[${STORAGE_KEY}] 无法读取 localStorage，当前会话使用初始数据，且不会覆盖现有存储。`
    )
    return null
  }

  if (raw === null) {
    shouldPersistStoredOrders = true
    return null
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    recordCorruptData(raw, 'JSON 解析失败', null, '本地订单数据 JSON 解析失败，将回退初始数据')
    return null
  }

  if (!Array.isArray(parsed)) {
    recordCorruptData(raw, '根节点不是数组', null, '本地订单数据根节点不是数组，将回退初始数据')
    return null
  }

  if (!parsed.length) return []

  const validOrders = parsed.filter(isStoredOrderValid)
  const invalidCount = parsed.length - validOrders.length

  if (!invalidCount) return validOrders

  if (!validOrders.length) {
    recordCorruptData(
      raw,
      '全部记录校验失败',
      invalidCount,
      '本地订单数据全部校验失败，将回退初始数据'
    )
    return null
  }

  recordCorruptData(
    raw,
    '部分记录校验失败',
    invalidCount,
    `本地订单数据存在非法记录，过滤后保留 ${validOrders.length} 条合法记录`
  )
  return validOrders
}

const storedOrders = readStoredOrders()
const orders = storedOrders || createSeedOrders()

function ensurePendingCorruptBackup() {
  if (pendingCorruptRaw === null) return true

  const backupKey = backupRawRecords(pendingCorruptRaw, '写入前补充备份', pendingCorruptCount)
  const countText =
    pendingCorruptCount === null ? '非法记录数量未知' : `非法记录 ${pendingCorruptCount} 条`

  if (!backupKey) {
    console.warn(
      `[${STORAGE_KEY}] 原始损坏数据仍未备份成功（${countText}），已阻止写入以避免覆盖；请清理浏览器存储空间后重试。`
    )
    return false
  }

  pendingCorruptRaw = null
  pendingCorruptCount = null
  console.warn(
    `[${STORAGE_KEY}] 原始损坏数据已补充备份到 ${backupKey}（${countText}），继续写入清洗后的数据。`
  )
  return true
}

function persistOrders() {
  if (!ensurePendingCorruptBackup()) return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
    return true
  } catch {
    console.warn(`[${STORAGE_KEY}] 订单数据写入 localStorage 失败，当前修改仅在本次会话生效。`)
    return false
  }
}

if (shouldPersistStoredOrders) persistOrders()

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function toPublicOrder(order) {
  return JSON.parse(JSON.stringify(order))
}

export function listOrderRecords() {
  return orders.map(toPublicOrder)
}

function findOrder(id) {
  return orders.find((order) => order.id === id)
}

function writeOrderOperation(order, action, detail) {
  recordOperationLog({
    module: LOG_MODULES.ORDER,
    action,
    targetType: 'order',
    targetId: order.id,
    targetName: order.orderNo,
    detail
  })
}

function buildStats() {
  const countByStatus = (status) => orders.filter((order) => order.status === status).length

  const paidOrders = orders.filter((order) => PAID_ORDER_STATUSES.includes(order.status))
  const sales = paidOrders.reduce((sum, order) => sum + order.payAmount, 0)

  return {
    total: orders.length,
    pendingPayment: countByStatus(ORDER_STATUS.PENDING_PAYMENT),
    pendingShipment: countByStatus(ORDER_STATUS.PENDING_SHIPMENT),
    shipping: countByStatus(ORDER_STATUS.SHIPPING),
    completed: countByStatus(ORDER_STATUS.COMPLETED),
    cancelled: countByStatus(ORDER_STATUS.CANCELLED),
    refunded: countByStatus(ORDER_STATUS.REFUNDED),
    paidOrders: paidOrders.length,
    sales: Math.round(sales * 100) / 100
  }
}

function queryOrders(params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize)) ? Number(params.pageSize) : 10
  const keyword = String(params.keyword || '')
    .trim()
    .toLowerCase()
  const status = params.status
  const startDate = params.startDate ? new Date(`${params.startDate}T00:00:00`) : null
  const endDate = params.endDate ? new Date(`${params.endDate}T23:59:59.999`) : null

  const filtered = orders
    .filter((order) => {
      if (keyword) {
        const hit =
          order.orderNo.toLowerCase().includes(keyword) ||
          order.userName.toLowerCase().includes(keyword) ||
          order.userPhone.includes(keyword) ||
          order.items.some((item) => item.name.toLowerCase().includes(keyword))
        if (!hit) return false
      }
      if (Object.values(ORDER_STATUS).includes(status) && order.status !== status) {
        return false
      }
      const createdAt = new Date(order.createdAt)
      if (startDate && !Number.isNaN(startDate.getTime()) && createdAt < startDate) {
        return false
      }
      if (endDate && !Number.isNaN(endDate.getTime()) && createdAt > endDate) {
        return false
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const start = (page - 1) * pageSize
  return {
    list: filtered.slice(start, start + pageSize).map(toPublicOrder),
    total: filtered.length,
    page,
    pageSize,
    stats: buildStats()
  }
}

function confirmPaymentRecord(id, config) {
  const order = findOrder(id)
  if (!order) fail(config, '订单不存在', 404)
  if (order.status !== ORDER_STATUS.PENDING_PAYMENT) {
    fail(config, '当前订单状态不支持确认收款')
  }

  deductOrderStock(order.items, config)
  const now = new Date().toISOString()
  order.status = ORDER_STATUS.PENDING_SHIPMENT
  order.paidAt = now
  order.stockEffect = 'deducted'
  order.updatedAt = now
  persistOrders()
  writeOrderOperation(
    order,
    LOG_ACTIONS.ORDER_PAY,
    `确认收款 ¥${order.payAmount}，扣减 ${order.items.length} 种商品共 ${order.totalQuantity} 件库存`
  )
  return toPublicOrder(order)
}

function shipOrderRecord(id, body, config) {
  const order = findOrder(id)
  if (!order) fail(config, '订单不存在', 404)
  if (order.status !== ORDER_STATUS.PENDING_SHIPMENT) {
    fail(config, '当前订单状态不支持发货')
  }

  const company = String(body.company || '').trim()
  if (!LOGISTICS_COMPANIES.includes(company)) fail(config, '请选择有效的物流公司')

  const trackingNo = String(body.trackingNo || '').trim()
  if (!/^[A-Za-z0-9-]{6,32}$/.test(trackingNo)) {
    fail(config, '运单号需为 6-32 位字母、数字或短横线')
  }

  const now = new Date().toISOString()
  order.status = ORDER_STATUS.SHIPPING
  order.shippedAt = now
  order.logistics = { company, trackingNo, shippedAt: now }
  order.updatedAt = now
  persistOrders()
  writeOrderOperation(
    order,
    LOG_ACTIONS.ORDER_SHIP,
    `订单已通过「${company}」发货，运单号 ${trackingNo}`
  )
  return toPublicOrder(order)
}

function completeOrderRecord(id, config) {
  const order = findOrder(id)
  if (!order) fail(config, '订单不存在', 404)
  if (order.status !== ORDER_STATUS.SHIPPING) {
    fail(config, '当前订单状态不支持确认完成')
  }

  const now = new Date().toISOString()
  order.status = ORDER_STATUS.COMPLETED
  order.completedAt = now
  order.updatedAt = now
  persistOrders()
  writeOrderOperation(order, LOG_ACTIONS.ORDER_COMPLETE, '确认订单已完成')
  return toPublicOrder(order)
}

function buildReason(reason, remark) {
  return remark ? `${reason}：${remark}` : reason
}

function cancelOrderRecord(id, body, config) {
  const order = findOrder(id)
  if (!order) fail(config, '订单不存在', 404)
  if (order.status !== ORDER_STATUS.PENDING_PAYMENT) {
    fail(config, '仅待付款订单可以取消')
  }

  const reason = String(body.reason || '').trim()
  if (reason.length < 2 || reason.length > 50) {
    fail(config, '请选择或填写 2-50 个字符的取消原因')
  }
  const remark = String(body.remark || '').trim()
  if (remark.length > 100) fail(config, '取消说明不能超过 100 个字符')

  const now = new Date().toISOString()
  order.status = ORDER_STATUS.CANCELLED
  order.cancelledAt = now
  order.cancelReason = buildReason(reason, remark)
  order.updatedAt = now
  persistOrders()
  writeOrderOperation(order, LOG_ACTIONS.ORDER_CANCEL, `取消订单，原因：${order.cancelReason}`)
  return toPublicOrder(order)
}

function refundOrderRecord(id, body, config) {
  const order = findOrder(id)
  if (!order) fail(config, '订单不存在', 404)
  if (!REFUNDABLE_ORDER_STATUSES.includes(order.status)) {
    fail(config, '当前订单状态不支持退款')
  }

  const reason = String(body.reason || '').trim()
  if (reason.length < 2 || reason.length > 50) {
    fail(config, '请选择或填写 2-50 个字符的退款原因')
  }
  const remark = String(body.remark || '').trim()
  if (remark.length > 100) fail(config, '退款说明不能超过 100 个字符')

  const previousStockEffect = order.stockEffect
  restoreOrderStock(order.items, config)
  const now = new Date().toISOString()
  order.status = ORDER_STATUS.REFUNDED
  order.refundedAt = now
  order.refundReason = buildReason(reason, remark)
  order.refundAmount = order.payAmount
  order.stockEffect = previousStockEffect === 'deducted' ? 'none' : 'restored'
  order.updatedAt = now
  persistOrders()
  writeOrderOperation(
    order,
    LOG_ACTIONS.ORDER_REFUND,
    `退款 ¥${order.payAmount}，原因：${order.refundReason}；已回补 ${order.totalQuantity} 件商品库存`
  )
  return toPublicOrder(order)
}

function resetOrderRecords() {
  const previousTotal = orders.length
  reconcileOrderStockEffects(orders)
  orders.splice(0, orders.length, ...createSeedOrders())
  persistOrders()
  recordOperationLog({
    module: LOG_MODULES.ORDER,
    action: LOG_ACTIONS.ORDER_RESET,
    targetType: 'order',
    targetName: '全部订单',
    detail: `恢复初始订单数据，原有 ${previousTotal} 笔，恢复后 ${orders.length} 笔，并回滚订单产生的库存变化`
  })
  return { total: orders.length }
}

export function handleOrderMock({ method, url, params, body, config }) {
  if (method === 'get' && url === '/orders') {
    return queryOrders(params)
  }

  if (method === 'post' && url === '/orders/reset') {
    return resetOrderRecords()
  }

  const actionMatch = url.match(/^\/orders\/([\w-]+)\/(pay|ship|complete|cancel|refund)$/)
  if (actionMatch && (method === 'patch' || method === 'put')) {
    const [, id, action] = actionMatch
    if (action === 'pay') return confirmPaymentRecord(id, config)
    if (action === 'ship') return shipOrderRecord(id, body, config)
    if (action === 'complete') return completeOrderRecord(id, config)
    if (action === 'cancel') return cancelOrderRecord(id, body, config)
    if (action === 'refund') return refundOrderRecord(id, body, config)
  }

  return undefined
}
