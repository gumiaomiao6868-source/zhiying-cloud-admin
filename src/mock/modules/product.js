import {
  LOW_STOCK_THRESHOLD,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUS,
  getStatusLabel
} from '@/constants/product'
import { LOG_ACTIONS, LOG_MODULES } from '@/constants/permission'
import { hasPermission } from '@/utils/permission'
import { recordOperationLog } from '@/utils/operationLog'

const STORAGE_KEY = 'zhiying:product-records'
const CORRUPT_BACKUP_KEY = `${STORAGE_KEY}:corrupt-backup`

let pendingCorruptRaw = null
let pendingCorruptCount = null
let shouldPersistStoredProducts = false

const seedProducts = [
  [
    '无线蓝牙降噪耳机 Air Pro',
    '数码配件',
    '/products/headphones.svg',
    399,
    499,
    128,
    'on_sale',
    '2025-12-01T10:15:00'
  ],
  [
    '便携蓝牙音箱 Mini Boom',
    '数码配件',
    '/products/speaker.svg',
    199,
    259,
    6,
    'on_sale',
    '2025-11-28T14:32:00'
  ],
  [
    '65W 氮化镓快充充电器',
    '数码配件',
    '/products/box.svg',
    129,
    159,
    320,
    'on_sale',
    '2025-11-22T09:40:00'
  ],
  [
    '高清降噪入耳式耳机 Lite',
    '数码配件',
    '/products/headphones.svg',
    89,
    119,
    0,
    'off_sale',
    '2025-11-15T16:20:00'
  ],
  [
    '磁吸无线充电宝 10000mAh',
    '数码配件',
    '/products/box.svg',
    169,
    219,
    45,
    'on_sale',
    '2025-11-08T11:05:00'
  ],
  [
    'Type-C 多功能拓展坞 8 合 1',
    '数码配件',
    '/products/speaker.svg',
    249,
    299,
    9,
    'on_sale',
    '2025-10-30T13:18:00'
  ],
  [
    '智能运动手环 Pro 5',
    '智能穿戴',
    '/products/band.svg',
    249,
    299,
    86,
    'on_sale',
    '2025-11-26T09:12:00'
  ],
  [
    '城市智能手表 S2',
    '智能穿戴',
    '/products/watch.svg',
    1099,
    1299,
    32,
    'on_sale',
    '2025-11-19T15:48:00'
  ],
  [
    '儿童定位电话手表 K3',
    '智能穿戴',
    '/products/watch.svg',
    599,
    699,
    4,
    'on_sale',
    '2025-11-10T10:26:00'
  ],
  [
    '轻盈睡眠监测指环',
    '智能穿戴',
    '/products/band.svg',
    799,
    899,
    0,
    'off_sale',
    '2025-10-28T17:33:00'
  ],
  [
    '户外运动手表 GT',
    '智能穿戴',
    '/products/watch.svg',
    1599,
    1899,
    18,
    'on_sale',
    '2025-10-17T08:55:00'
  ],
  [
    '智能手环青春版',
    '智能穿戴',
    '/products/band.svg',
    149,
    199,
    210,
    'on_sale',
    '2025-10-06T14:07:00'
  ],
  [
    '机械键盘 K87 三模版',
    '电脑外设',
    '/products/keyboard.svg',
    329,
    399,
    54,
    'on_sale',
    '2025-11-24T11:22:00'
  ],
  [
    '轻量化无线游戏鼠标 M6',
    '电脑外设',
    '/products/mouse.svg',
    199,
    249,
    7,
    'on_sale',
    '2025-11-13T16:41:00'
  ],
  [
    '27 英寸 2K 显示器 Pro',
    '电脑外设',
    '/products/keyboard.svg',
    1499,
    1799,
    12,
    'on_sale',
    '2025-11-02T09:30:00'
  ],
  [
    '人体工学垂直鼠标',
    '电脑外设',
    '/products/mouse.svg',
    159,
    199,
    32,
    'off_sale',
    '2025-10-21T13:56:00'
  ],
  [
    '75% 客制化机械键盘',
    '电脑外设',
    '/products/keyboard.svg',
    499,
    599,
    26,
    'on_sale',
    '2025-10-11T10:44:00'
  ],
  [
    '4K 高清网络摄像头',
    '电脑外设',
    '/products/camera.svg',
    399,
    499,
    63,
    'on_sale',
    '2025-09-29T15:19:00'
  ],
  [
    '智能空气炸锅 4.5L',
    '家用电器',
    '/products/airfryer.svg',
    299,
    399,
    74,
    'on_sale',
    '2025-11-27T08:46:00'
  ],
  [
    '便携无线榨汁杯',
    '家用电器',
    '/products/blender.svg',
    99,
    129,
    140,
    'on_sale',
    '2025-11-17T12:35:00'
  ],
  [
    '家用静音破壁机',
    '家用电器',
    '/products/blender.svg',
    599,
    799,
    5,
    'on_sale',
    '2025-11-05T17:12:00'
  ],
  [
    '手持无线吸尘器 V8',
    '家用电器',
    '/products/box.svg',
    899,
    1099,
    21,
    'on_sale',
    '2025-10-24T09:58:00'
  ],
  [
    '智能电热水壶 1.7L',
    '家用电器',
    '/products/kettle.svg',
    129,
    169,
    48,
    'off_sale',
    '2025-10-14T14:23:00'
  ],
  [
    '多功能料理锅',
    '家用电器',
    '/products/airfryer.svg',
    459,
    599,
    37,
    'on_sale',
    '2025-10-02T11:37:00'
  ],
  [
    '护眼智能台灯 Pro',
    '家居生活',
    '/products/lamp.svg',
    199,
    259,
    93,
    'on_sale',
    '2025-11-25T16:05:00'
  ],
  [
    '北欧陶瓷保温杯 500ml',
    '家居生活',
    '/products/kettle.svg',
    79,
    99,
    8,
    'on_sale',
    '2025-11-14T10:49:00'
  ],
  ['记忆棉护颈枕', '家居生活', '/products/bag.svg', 129, 169, 56, 'on_sale', '2025-11-03T13:27:00'],
  [
    '香薰加湿器大容量',
    '家居生活',
    '/products/lamp.svg',
    159,
    199,
    25,
    'off_sale',
    '2025-10-23T15:54:00'
  ],
  [
    '简约桌面收纳套装',
    '家居生活',
    '/products/box.svg',
    69,
    89,
    118,
    'on_sale',
    '2025-10-12T09:16:00'
  ],
  [
    '智能感应垃圾桶',
    '家居生活',
    '/products/box.svg',
    239,
    299,
    3,
    'on_sale',
    '2025-09-30T17:08:00'
  ],
  [
    '可调节哑铃套装 20kg',
    '运动户外',
    '/products/sports.svg',
    299,
    399,
    44,
    'on_sale',
    '2025-11-23T08:31:00'
  ],
  [
    '城市通勤双肩包',
    '运动户外',
    '/products/bag.svg',
    239,
    299,
    5,
    'on_sale',
    '2025-11-12T14:18:00'
  ],
  [
    '碳纤维折叠登山杖',
    '运动户外',
    '/products/sports.svg',
    189,
    239,
    27,
    'on_sale',
    '2025-10-31T11:42:00'
  ],
  [
    '专业瑜伽垫 TPE',
    '运动户外',
    '/products/sports.svg',
    129,
    169,
    0,
    'off_sale',
    '2025-10-20T16:29:00'
  ],
  [
    '户外露营折叠椅',
    '运动户外',
    '/products/bag.svg',
    159,
    199,
    66,
    'on_sale',
    '2025-10-09T10:03:00'
  ],
  [
    '智能跳绳计数器',
    '运动户外',
    '/products/sports.svg',
    69,
    89,
    180,
    'on_sale',
    '2025-09-27T13:52:00'
  ]
]

const CATEGORY_DESCRIPTIONS = {
  数码配件: '兼容主流设备，连接稳定，适合日常通勤与办公场景。',
  智能穿戴: '轻巧贴合，支持运动与健康数据记录，续航持久。',
  电脑外设: '人体工学设计，响应迅速，提升桌面使用体验。',
  家用电器: '操作简单，兼顾性能与能耗，适合家庭日常使用。',
  家居生活: '简约设计融入家居空间，选材耐用，易于打理。',
  运动户外: '轻量化材质，收纳方便，满足日常训练与户外出行。'
}

function buildDescription(name, category) {
  return `${name}，${CATEGORY_DESCRIPTIONS[category] || '品质可靠，支持 7 天无理由退换。'}`
}

function createSeedProducts() {
  return seedProducts.map(
    ([name, category, image, price, originalPrice, stock, status, createdAt], index) => ({
      id: `P${10001 + index}`,
      name,
      code: `SP${10001 + index}`,
      category,
      image,
      price,
      originalPrice,
      stock,
      status,
      description: buildDescription(name, category),
      createdAt
    })
  )
}

function isStoredProductValid(product) {
  return (
    product &&
    typeof product === 'object' &&
    typeof product.id === 'string' &&
    /^P\d+$/.test(product.id) &&
    typeof product.name === 'string' &&
    typeof product.code === 'string' &&
    PRODUCT_CATEGORIES.includes(product.category) &&
    typeof product.image === 'string' &&
    product.image.length > 0 &&
    Number.isFinite(product.price) &&
    product.price > 0 &&
    Number.isFinite(product.originalPrice) &&
    product.originalPrice > 0 &&
    Number.isInteger(product.stock) &&
    product.stock >= 0 &&
    typeof product.description === 'string' &&
    (product.status === PRODUCT_STATUS.ON_SALE || product.status === PRODUCT_STATUS.OFF_SALE) &&
    typeof product.createdAt === 'string' &&
    !Number.isNaN(new Date(product.createdAt).getTime())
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
    shouldPersistStoredProducts = true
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

function readStoredProducts() {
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
    shouldPersistStoredProducts = true
    return null
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    recordCorruptData(raw, 'JSON 解析失败', null, '本地商品数据 JSON 解析失败，将回退初始数据')
    return null
  }

  if (!Array.isArray(parsed)) {
    recordCorruptData(raw, '根节点不是数组', null, '本地商品数据根节点不是数组，将回退初始数据')
    return null
  }

  if (!parsed.length) return []

  const validProducts = parsed.filter(isStoredProductValid)
  const invalidCount = parsed.length - validProducts.length

  if (!invalidCount) return validProducts

  if (!validProducts.length) {
    recordCorruptData(
      raw,
      '全部记录校验失败',
      invalidCount,
      '本地商品数据全部校验失败，将回退初始数据'
    )
    return null
  }

  recordCorruptData(
    raw,
    '部分记录校验失败',
    invalidCount,
    `本地商品数据存在非法记录，过滤后保留 ${validProducts.length} 条合法记录`
  )
  return validProducts
}

const storedProducts = readStoredProducts()
const products = storedProducts || createSeedProducts()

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

function persistProducts() {
  if (!ensurePendingCorruptBackup()) return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
    return true
  } catch {
    console.warn(`[${STORAGE_KEY}] 商品数据写入 localStorage 失败，当前修改仅在本次会话生效。`)
    return false
  }
}

if (shouldPersistStoredProducts) persistProducts()

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function toPublicProduct(product) {
  return { ...product }
}

export function listProductRecords() {
  return products.map(toPublicProduct)
}

function nextProductId() {
  const maxId = products.reduce((max, item) => Math.max(max, Number(item.id.slice(1))), 10000)
  return `P${maxId + 1}`
}

function findProduct(id) {
  return products.find((item) => item.id === id)
}

function assertCodeAvailable(code, excludeId, config) {
  const duplicated = products.some(
    (item) => item.code.toLowerCase() === code.toLowerCase() && item.id !== excludeId
  )
  if (duplicated) {
    fail(config, `商品编号「${code}」已存在，请更换后重试`)
  }
}

function pick(body, key, existing) {
  return body[key] === undefined ? existing?.[key] : body[key]
}

function normalizeInput(body, existing, config) {
  const name = String(pick(body, 'name', existing) ?? '').trim()
  if (!name) fail(config, '请输入商品名称')
  if (name.length < 2 || name.length > 50) fail(config, '商品名称长度需为 2-50 个字符')

  const code = String(pick(body, 'code', existing) ?? '').trim()
  if (!code) fail(config, '请输入商品编号')
  if (!/^[A-Za-z0-9-]{4,20}$/.test(code)) {
    fail(config, '商品编号需为 4-20 位字母、数字或短横线')
  }
  assertCodeAvailable(code, existing?.id, config)

  const category = String(pick(body, 'category', existing) ?? '').trim()
  if (!PRODUCT_CATEGORIES.includes(category)) fail(config, '请选择有效的商品分类')

  const image = String(pick(body, 'image', existing) ?? '').trim()
  if (!image) fail(config, '请上传商品主图')

  const price = Number(pick(body, 'price', existing))
  if (!Number.isFinite(price) || price <= 0) fail(config, '商品售价必须大于 0')

  const originalPrice = Number(pick(body, 'originalPrice', existing))
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) {
    fail(config, '商品原价必须大于 0')
  }

  const stock = Number(pick(body, 'stock', existing))
  if (!Number.isInteger(stock) || stock < 0) {
    fail(config, '商品库存必须为大于等于 0 的整数')
  }

  const description = String(pick(body, 'description', existing) ?? '').trim()
  if (description.length > 200) fail(config, '商品描述不能超过 200 个字符')

  const status = pick(body, 'status', existing) ?? PRODUCT_STATUS.ON_SALE
  if (status !== PRODUCT_STATUS.ON_SALE && status !== PRODUCT_STATUS.OFF_SALE) {
    fail(config, '商品状态不正确')
  }

  return {
    name,
    code,
    category,
    image,
    price: Math.round(price * 100) / 100,
    originalPrice: Math.round(originalPrice * 100) / 100,
    stock,
    description,
    status
  }
}

function buildStats() {
  return {
    total: products.length,
    onSale: products.filter((item) => item.status === PRODUCT_STATUS.ON_SALE).length,
    offSale: products.filter((item) => item.status === PRODUCT_STATUS.OFF_SALE).length,
    lowStock: products.filter((item) => item.stock <= LOW_STOCK_THRESHOLD).length,
    outOfStock: products.filter((item) => item.stock === 0).length,
    threshold: LOW_STOCK_THRESHOLD
  }
}

function queryProducts(params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize)) ? Number(params.pageSize) : 10
  const keyword = String(params.name || '')
    .trim()
    .toLowerCase()
  const category = String(params.category || '').trim()
  const status = params.status

  const filtered = products
    .filter((item) => {
      if (keyword && !item.name.toLowerCase().includes(keyword)) return false
      if (category && item.category !== category) return false
      if (
        (status === PRODUCT_STATUS.ON_SALE || status === PRODUCT_STATUS.OFF_SALE) &&
        item.status !== status
      ) {
        return false
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const start = (page - 1) * pageSize
  return {
    list: filtered.slice(start, start + pageSize).map(toPublicProduct),
    total: filtered.length,
    page,
    pageSize,
    stats: buildStats()
  }
}

function checkCode(params = {}) {
  const code = String(params.code || '')
    .trim()
    .toLowerCase()
  const excludeId = String(params.excludeId || '')
  if (!code) return { available: false }
  return {
    available: !products.some((item) => item.code.toLowerCase() === code && item.id !== excludeId)
  }
}

function writeProductOperation(product, action, detail) {
  recordOperationLog({
    module: LOG_MODULES.PRODUCT,
    action,
    targetType: 'product',
    targetId: product.id,
    targetName: product.name,
    detail
  })
}

function createProductRecord(body, config) {
  const data = normalizeInput(body, null, config)
  const product = {
    id: nextProductId(),
    ...data,
    createdAt: new Date().toISOString()
  }
  products.unshift(product)
  persistProducts()
  writeProductOperation(
    product,
    LOG_ACTIONS.PRODUCT_CREATE,
    `新增商品「${product.name}」，编号 ${product.code}，初始库存 ${product.stock}`
  )
  return toPublicProduct(product)
}

function updateProductRecord(id, body, config) {
  const product = findProduct(id)
  if (!product) fail(config, '商品不存在或已被删除', 404)

  if (
    body.status !== undefined &&
    body.status !== product.status &&
    !hasPermission('product:status')
  ) {
    fail(config, '您没有权限修改商品上下架状态', 403)
  }

  if (
    body.stock !== undefined &&
    Number(body.stock) !== product.stock &&
    !hasPermission('product:stock')
  ) {
    fail(config, '您没有权限调整商品库存', 403)
  }

  const data = normalizeInput(body, product, config)
  const previousStock = product.stock
  const previousStatus = product.status
  Object.assign(product, data)
  persistProducts()
  const changes = []
  if (product.stock !== previousStock) changes.push(`库存 ${previousStock} → ${product.stock}`)
  if (product.status !== previousStatus) {
    changes.push(`状态 ${getStatusLabel(previousStatus)} → ${getStatusLabel(product.status)}`)
  }
  writeProductOperation(
    product,
    LOG_ACTIONS.PRODUCT_UPDATE,
    changes.length ? `更新商品资料，${changes.join('，')}` : '更新商品基础资料'
  )
  return toPublicProduct(product)
}

function updateStatusRecord(id, body, config) {
  const product = findProduct(id)
  if (!product) fail(config, '商品不存在或已被删除', 404)
  const status = body.status
  if (status !== PRODUCT_STATUS.ON_SALE && status !== PRODUCT_STATUS.OFF_SALE) {
    fail(config, '商品状态不正确')
  }
  const previousStatus = product.status
  product.status = status
  persistProducts()
  writeProductOperation(
    product,
    LOG_ACTIONS.PRODUCT_STATUS,
    `商品状态由「${getStatusLabel(previousStatus)}」调整为「${getStatusLabel(status)}」`
  )
  return toPublicProduct(product)
}

function updateStockRecord(id, body, config) {
  const product = findProduct(id)
  if (!product) fail(config, '商品不存在或已被删除', 404)
  const stock = Number(body.stock)
  if (!Number.isInteger(stock) || stock < 0) {
    fail(config, '商品库存必须为大于等于 0 的整数')
  }
  const previousStock = product.stock
  product.stock = stock
  persistProducts()
  writeProductOperation(
    product,
    LOG_ACTIONS.PRODUCT_STOCK,
    `手动调整库存：${previousStock} → ${stock}`
  )
  return toPublicProduct(product)
}

function collectOrderItemRequirements(items, config) {
  if (!Array.isArray(items) || !items.length) {
    fail(config, '订单商品明细不正确，无法同步库存')
  }

  const requirements = new Map()
  items.forEach((item) => {
    const productId = typeof item?.productId === 'string' ? item.productId.trim() : ''
    const quantity = Number(item?.quantity)
    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
      fail(config, '订单商品明细包含无效的商品或数量，无法同步库存')
    }
    requirements.set(productId, (requirements.get(productId) || 0) + quantity)
  })
  return requirements
}

export function deductOrderStock(items, config) {
  const requirements = collectOrderItemRequirements(items, config)
  const targets = Array.from(requirements.entries()).map(([productId, quantity]) => {
    const product = findProduct(productId)
    if (!product) {
      fail(config, `订单商品「${productId}」已不存在，无法完成库存扣减`)
    }
    if (product.stock < quantity) {
      fail(
        config,
        `商品「${product.name}」库存不足，当前库存 ${product.stock}，订单需要 ${quantity}`
      )
    }
    return { product, quantity }
  })

  targets.forEach(({ product, quantity }) => {
    product.stock -= quantity
  })
  persistProducts()
  return {
    changed: targets.length,
    items: targets.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
      stock: product.stock
    }))
  }
}

export function restoreOrderStock(items, config) {
  const requirements = collectOrderItemRequirements(items, config)
  const restored = []
  const skipped = []

  requirements.forEach((quantity, productId) => {
    const product = findProduct(productId)
    if (!product) {
      skipped.push(productId)
      return
    }
    product.stock += quantity
    restored.push({
      productId: product.id,
      quantity,
      stock: product.stock
    })
  })

  if (restored.length) persistProducts()
  return { restored, skipped }
}

export function reconcileOrderStockEffects(orderRecords, config) {
  if (!Array.isArray(orderRecords)) {
    fail(config, '订单库存回滚数据格式不正确')
  }

  const deltas = new Map()
  orderRecords.forEach((order) => {
    if (order?.stockEffect !== 'deducted' && order?.stockEffect !== 'restored') return
    const requirements = collectOrderItemRequirements(order.items, config)
    requirements.forEach((quantity, productId) => {
      const delta = order.stockEffect === 'deducted' ? quantity : -quantity
      deltas.set(productId, (deltas.get(productId) || 0) + delta)
    })
  })

  const targets = Array.from(deltas.entries())
    .filter(([, delta]) => delta !== 0)
    .map(([productId, delta]) => {
      const product = findProduct(productId)
      if (!product) {
        fail(config, `订单关联商品「${productId}」已不存在，无法执行库存回滚`)
      }
      const nextStock = product.stock + delta
      if (nextStock < 0) {
        fail(
          config,
          `商品「${product.name}」当前库存 ${product.stock}，不足以回滚退款回补并恢复初始订单状态`
        )
      }
      return { product, delta, nextStock }
    })

  targets.forEach(({ product, nextStock }) => {
    product.stock = nextStock
  })
  if (targets.length) persistProducts()
  return {
    changed: targets.length,
    items: targets.map(({ product, delta, nextStock }) => ({
      productId: product.id,
      delta,
      stock: nextStock
    }))
  }
}

function deleteProductRecord(id, config) {
  const index = products.findIndex((item) => item.id === id)
  if (index === -1) fail(config, '商品不存在或已被删除', 404)
  const [product] = products.splice(index, 1)
  persistProducts()
  writeProductOperation(
    product,
    LOG_ACTIONS.PRODUCT_DELETE,
    `删除商品「${product.name}」，编号 ${product.code}，剩余库存 ${product.stock}`
  )
  return { id }
}

function resetProductRecords() {
  const previousTotal = products.length
  products.splice(0, products.length, ...createSeedProducts())
  persistProducts()
  recordOperationLog({
    module: LOG_MODULES.PRODUCT,
    action: LOG_ACTIONS.PRODUCT_RESET,
    targetType: 'product',
    targetName: '全部商品',
    detail: `恢复初始商品数据，原有 ${previousTotal} 条，恢复后 ${products.length} 条`
  })
  return { total: products.length }
}

export function handleProductMock({ method, url, params, body, config }) {
  if (method === 'get' && url === '/products') {
    return queryProducts(params)
  }

  if (method === 'get' && url === '/products/check-code') {
    return checkCode(params)
  }

  if (method === 'post' && url === '/products') {
    return createProductRecord(body, config)
  }

  if (method === 'post' && url === '/products/reset') {
    return resetProductRecords()
  }

  const statusMatch = url.match(/^\/products\/([\w-]+)\/status$/)
  if (statusMatch && (method === 'patch' || method === 'put')) {
    return updateStatusRecord(statusMatch[1], body, config)
  }

  const stockMatch = url.match(/^\/products\/([\w-]+)\/stock$/)
  if (stockMatch && (method === 'patch' || method === 'put')) {
    return updateStockRecord(stockMatch[1], body, config)
  }

  const detailMatch = url.match(/^\/products\/([\w-]+)$/)
  if (detailMatch) {
    const id = detailMatch[1]
    if (method === 'put' || method === 'patch') {
      return updateProductRecord(id, body, config)
    }
    if (method === 'delete') {
      return deleteProductRecord(id, config)
    }
  }

  return undefined
}
