import { pruneUserRoleAssignments, removeUserRoleAssignments } from '../../utils/userRoleStorage.js'

const STORAGE_KEY = 'zhiying:user-records'
const CORRUPT_BACKUP_KEY = `${STORAGE_KEY}:corrupt-backup`

let pendingCorruptRaw = null
let pendingCorruptCount = null
let shouldPersistStoredUsers = false

const seedUsers = [
  ['陈嘉禾', 'R1002', '13800138001', 'chenjiahe@zhiying.com', '2024-11-06T09:12:34', 'enabled'],
  ['周予安', 'zhouyuan', '13900139002', 'zhouyuan@163.com', '2024-11-18T14:05:22', 'enabled'],
  [
    '苏晚晴',
    'suwanqing',
    '13700137003',
    'suwanqing@zhiying.com',
    '2024-12-02T10:48:09',
    'disabled'
  ],
  ['顾承泽', 'R1003', '15900159004', 'guchengze@qq.com', '2024-12-15T16:32:41', 'enabled'],
  [
    '沈星野',
    'shenxingye',
    '13600136005',
    'shenxingye@zhiying.com',
    '2024-12-27T08:57:18',
    'enabled'
  ],
  [
    '江听澜',
    'jiangtinglan',
    '18800188006',
    'jiangtinglan@126.com',
    '2025-01-05T11:20:56',
    'disabled'
  ],
  ['许南乔', 'R1004', '13500135007', 'xunanqiao@zhiying.com', '2025-01-19T15:44:03', 'enabled'],
  ['唐予川', 'tangyuchuan', '18600186008', 'tangyuchuan@163.com', '2025-02-01T09:38:27', 'enabled'],
  [
    '韩清越',
    'R1003_R1004',
    '13200132009',
    'hanqingyue@zhiying.com',
    '2025-02-11T13:16:49',
    'enabled'
  ],
  ['陆时安', 'lushian', '18700187010', 'lushian@qq.com', '2025-02-23T17:02:10', 'disabled'],
  ['温以宁', 'R1005', '13100131011', 'wenyining@zhiying.com', '2025-03-04T10:11:38', 'enabled'],
  ['程亦舟', 'chengyizhou', '15800158012', 'chengyizhou@126.com', '2025-03-16T14:27:55', 'enabled'],
  [
    '宋知夏',
    'songzhixia',
    '15000150013',
    'songzhixia@zhiying.com',
    '2025-03-29T09:46:13',
    'disabled'
  ],
  ['傅砚辞', 'fuyanci', '18900189014', 'fuyanci@163.com', '2025-04-07T16:09:31', 'enabled'],
  ['谢云舒', 'xieyunshu', '13300133015', 'xieyunshu@zhiying.com', '2025-04-21T11:33:07', 'enabled'],
  ['白景行', 'baijingxing', '15500155016', 'baijingxing@qq.com', '2025-05-02T08:24:46', 'enabled'],
  [
    '秦书瑶',
    'qinshuyao',
    '18200182017',
    'qinshuyao@zhiying.com',
    '2025-05-15T15:51:29',
    'disabled'
  ],
  ['孟闻溪', 'mengwenxi', '15600156018', 'mengwenxi@126.com', '2025-05-27T10:18:52', 'enabled'],
  ['罗一诺', 'luoyinuo', '18500185019', 'luoyinuo@zhiying.com', '2025-06-08T13:42:16', 'enabled'],
  ['段清和', 'duanqinghe', '13400134020', 'duanqinghe@163.com', '2025-06-19T09:05:33', 'enabled'],
  [
    '邵言蹊',
    'shaoyanxi',
    '18300183021',
    'shaoyanxi@zhiying.com',
    '2025-07-01T17:28:44',
    'disabled'
  ],
  [
    '常屿川',
    'changyuchuan',
    '15700157022',
    'changyuchuan@qq.com',
    '2025-07-13T14:07:19',
    'enabled'
  ],
  [
    '蒋念安',
    'jiangnianan',
    '18100181023',
    'jiangnianan@zhiying.com',
    '2025-07-25T08:49:02',
    'enabled'
  ],
  ['莫怀瑾', 'mohuaijin', '15100151024', 'mohuaijin@126.com', '2025-08-06T11:56:37', 'enabled'],
  ['何书逸', 'heshuyi', '15200152025', 'heshuyi@zhiying.com', '2025-08-18T16:23:50', 'disabled'],
  ['徐晚宁', 'xuwanning', '15300153026', 'xuwanning@163.com', '2025-08-29T10:34:08', 'enabled'],
  [
    '魏清舟',
    'weiqingzhou',
    '18400184027',
    'weiqingzhou@zhiying.com',
    '2025-09-09T13:48:22',
    'enabled'
  ],
  ['程知遥', 'chengzhiyao', '13000130028', 'chengzhiyao@qq.com', '2025-09-21T09:17:41', 'enabled'],
  [
    '邓星回',
    'dengxinghui',
    '17600176029',
    'dengxinghui@zhiying.com',
    '2025-10-03T15:39:55',
    'disabled'
  ],
  ['冯亦辰', 'fengyichen', '17700177030', 'fengyichen@126.com', '2025-10-15T08:56:14', 'enabled'],
  ['卢念初', 'lunianchu', '17800178031', 'lunianchu@zhiying.com', '2025-10-26T14:21:06', 'enabled'],
  ['苏慕白', 'sumubai', '17900179032', 'sumubai@163.com', '2025-11-04T10:42:30', 'enabled'],
  [
    '孟南枝',
    'mengnanzhi',
    '17000170033',
    'mengnanzhi@zhiying.com',
    '2025-11-12T16:08:47',
    'disabled'
  ],
  ['钟叙白', 'zhongxubai', '17100171034', 'zhongxubai@qq.com', '2025-11-21T09:31:25', 'enabled'],
  [
    '任清欢',
    'renqinghuan',
    '17200172035',
    'renqinghuan@zhiying.com',
    '2025-11-28T13:05:53',
    'enabled'
  ],
  ['谭予星', 'tanyuxing', '17300173036', 'tanyuxing@126.com', '2025-12-03T11:47:12', 'enabled']
]

function createSeedUsers() {
  return seedUsers.map(([name, account, phone, email, registeredAt, status], index) => ({
    id: `U${10001 + index}`,
    name,
    account,
    phone,
    email,
    registeredAt,
    status,
    password: '123456'
  }))
}

function isStoredUserValid(user) {
  return (
    user &&
    typeof user === 'object' &&
    typeof user.id === 'string' &&
    /^U\d+$/.test(user.id) &&
    typeof user.name === 'string' &&
    typeof user.account === 'string' &&
    typeof user.phone === 'string' &&
    typeof user.email === 'string' &&
    typeof user.registeredAt === 'string' &&
    !Number.isNaN(new Date(user.registeredAt).getTime()) &&
    (user.status === 'enabled' || user.status === 'disabled')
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
    shouldPersistStoredUsers = true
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

function normalizeStoredUser(user) {
  return {
    ...user,
    password: typeof user.password === 'string' ? user.password : '123456'
  }
}

function readStoredUsers() {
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
    shouldPersistStoredUsers = true
    return null
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    recordCorruptData(raw, 'JSON 解析失败', null, '本地用户数据 JSON 解析失败，将回退初始数据')
    return null
  }

  if (!Array.isArray(parsed)) {
    recordCorruptData(raw, '根节点不是数组', null, '本地用户数据根节点不是数组，将回退初始数据')
    return null
  }

  if (!parsed.length) return []

  const validUsers = parsed.filter(isStoredUserValid)
  const invalidCount = parsed.length - validUsers.length

  if (!invalidCount) return validUsers.map(normalizeStoredUser)

  if (!validUsers.length) {
    recordCorruptData(
      raw,
      '全部记录校验失败',
      invalidCount,
      '本地用户数据全部校验失败，将回退初始数据'
    )
    return null
  }

  recordCorruptData(
    raw,
    '部分记录校验失败',
    invalidCount,
    `本地用户数据存在非法记录，过滤后保留 ${validUsers.length} 条合法记录`
  )
  return validUsers.map(normalizeStoredUser)
}

const storedUsers = readStoredUsers()
const users = storedUsers || createSeedUsers()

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

function persistUsers() {
  if (!ensurePendingCorruptBackup()) return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    return true
  } catch {
    console.warn(`[${STORAGE_KEY}] 用户数据写入 localStorage 失败，当前修改仅在本次会话生效。`)
    return false
  }
}

if (shouldPersistStoredUsers) persistUsers()

function toPublicUser(user) {
  const { password: _password, ...rest } = user
  return { ...rest }
}

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function normalizeStatus(status) {
  return status === 'disabled' ? 'disabled' : 'enabled'
}

function nextUserId() {
  const maxId = users.reduce((max, user) => Math.max(max, Number(user.id.slice(1))), 10000)
  return `U${maxId + 1}`
}

function findUser(id) {
  return users.find((user) => user.id === id)
}

export function findUserByAccount(account) {
  const keyword = String(account || '')
    .trim()
    .toLowerCase()
  if (!keyword) return null
  const user = users.find((item) => item.account.toLowerCase() === keyword)
  return user ? { ...user } : null
}

export function findUserById(id) {
  const user = findUser(String(id || ''))
  return user ? { ...user } : null
}

export function listUserRecords() {
  return users.map(toPublicUser)
}

export function listUserRecordIds() {
  return users.map((user) => user.id)
}

function assertAccountAvailable(account, excludeId, config) {
  const duplicated = users.some(
    (user) => user.account.toLowerCase() === account.toLowerCase() && user.id !== excludeId
  )
  if (duplicated) {
    fail(config, `用户账号「${account}」已存在，请更换后重试`)
  }
}

function queryUsers(params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize)) ? Number(params.pageSize) : 10
  const keyword = String(params.name || '')
    .trim()
    .toLowerCase()
  const phone = String(params.phone || '').trim()
  const status = params.status

  const filtered = users
    .filter((user) => {
      if (keyword && !user.name.toLowerCase().includes(keyword)) return false
      if (phone && !user.phone.includes(phone)) return false
      if ((status === 'enabled' || status === 'disabled') && user.status !== status) return false
      return true
    })
    .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))

  const start = (page - 1) * pageSize
  return {
    list: filtered.slice(start, start + pageSize).map(toPublicUser),
    total: filtered.length,
    page,
    pageSize
  }
}

function createUser(body, config) {
  const account = String(body.account || '').trim()
  if (!account) fail(config, '请输入用户账号')
  assertAccountAvailable(account, null, config)

  const user = {
    id: nextUserId(),
    name: String(body.name || '').trim(),
    account,
    phone: String(body.phone || '').trim(),
    email: String(body.email || '').trim(),
    registeredAt: new Date().toISOString(),
    status: normalizeStatus(body.status),
    password: String(body.password || '123456')
  }
  users.unshift(user)
  persistUsers()
  return toPublicUser(user)
}

function updateUserRecord(id, body, config) {
  const user = findUser(id)
  if (!user) fail(config, '用户不存在或已被删除', 404)

  const account = String(body.account || user.account).trim()
  assertAccountAvailable(account, id, config)

  user.name = String(body.name || user.name).trim()
  user.account = account
  user.phone = String(body.phone || user.phone).trim()
  user.email = String(body.email || user.email).trim()
  user.status = normalizeStatus(body.status)
  if (body.password) user.password = String(body.password)
  persistUsers()

  return toPublicUser(user)
}

function deleteUserRecord(id, config) {
  const index = users.findIndex((user) => user.id === id)
  if (index === -1) fail(config, '用户不存在或已被删除', 404)
  users.splice(index, 1)
  removeUserRoleAssignments(id)
  persistUsers()
  return { id }
}

function resetUserRecords() {
  pruneUserRoleAssignments(users.map((user) => user.id))
  users.splice(0, users.length, ...createSeedUsers())
  persistUsers()
  return { total: users.length }
}

export function handleUserMock({ method, url, params, body, config }) {
  if (method === 'get' && url === '/users') {
    pruneUserRoleAssignments(users.map((user) => user.id))
    return queryUsers(params)
  }

  if (method === 'post' && url === '/users') {
    return createUser(body, config)
  }

  if (method === 'post' && url === '/users/reset') {
    return resetUserRecords()
  }

  const detailMatch = url.match(/^\/users\/([\w-]+)$/)
  if (detailMatch) {
    const id = detailMatch[1]
    if (method === 'put' || method === 'patch') {
      return updateUserRecord(id, body, config)
    }
    if (method === 'delete') {
      return deleteUserRecord(id, config)
    }
  }

  return undefined
}
