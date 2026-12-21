import {
  ALL_BUTTON_PERMISSIONS,
  ALL_MENU_PERMISSIONS,
  DEFAULT_ROLE_SEEDS,
  DEMO_USER_ROLE_ASSIGNMENTS,
  LOG_ACTIONS,
  LOG_ACTION_LABELS,
  LOG_MODULE_LABELS,
  LOG_MODULES,
  LOG_RESULTS,
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_CODE,
  SUPER_ADMIN_ROLE_ID,
  SYSTEM_OPERATOR
} from '../constants/permission.js'

export const RBAC_STORAGE_KEY = 'zhiying:rbac-records'
export const RBAC_BACKUP_PREFIX = `${RBAC_STORAGE_KEY}:backup:`
export const RBAC_SCHEMA_VERSION = 1

const PERSIST_ERROR_MESSAGE = '权限数据保存失败，请检查浏览器存储权限或剩余空间'
const BACKUP_ERROR_MESSAGE = '异常权限数据备份失败，已停止写入修复结果'

const ROLE_TAG_TYPES = ['primary', 'success', 'warning', 'danger', 'info']
const MENU_PERMISSION_SET = new Set(ALL_MENU_PERMISSIONS)
const BUTTON_PERMISSION_SET = new Set(ALL_BUTTON_PERMISSIONS)
const LOG_MODULE_SET = new Set(Object.values(LOG_MODULES))
const LOG_RESULT_SET = new Set(Object.values(LOG_RESULTS))

let logSequence = 0

function nowIso() {
  return new Date().toISOString()
}

function isIsoDate(value) {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime())
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function getStorage() {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage || null
  } catch {
    return null
  }
}

function createLogId() {
  logSequence += 1
  return `LOG${Date.now()}${String(logSequence).padStart(3, '0')}`
}

export function createOperationLog({
  module = LOG_MODULES.SYSTEM,
  action,
  actionLabel = LOG_ACTION_LABELS[action] || action,
  operatorId = SYSTEM_OPERATOR.id,
  operatorName = SYSTEM_OPERATOR.name,
  operatorAccount = '',
  targetType = 'system',
  targetId = '',
  targetName = '',
  detail = '',
  description = detail,
  result = LOG_RESULTS.SUCCESS
}) {
  return {
    id: createLogId(),
    module,
    moduleLabel: LOG_MODULE_LABELS[module] || '系统维护',
    action,
    actionLabel,
    operatorId,
    operatorName,
    operatorAccount,
    targetType,
    targetId,
    targetName,
    description: description || actionLabel,
    detail,
    result,
    createdAt: nowIso()
  }
}

function isSuperAdminRole(role) {
  return role.id === SUPER_ADMIN_ROLE_ID || role.code === SUPER_ADMIN_ROLE_CODE
}

function normalizePermissionList(value, allowedPermissions) {
  if (!Array.isArray(value)) {
    return { list: [], changed: value !== undefined }
  }

  const selected = new Set(value.filter((item) => allowedPermissions.has(item)))
  const list = Array.from(allowedPermissions).filter((item) => selected.has(item))
  const changed =
    list.length !== value.length || value.some((item) => !allowedPermissions.has(item))

  return { list, changed }
}

function normalizeRole(role) {
  if (!role || typeof role !== 'object' || Array.isArray(role)) return null

  const id = typeof role.id === 'string' ? role.id.trim() : ''
  const code = typeof role.code === 'string' ? role.code.trim() : ''
  const name = typeof role.name === 'string' ? role.name.trim() : ''

  if (!/^R\d+$/.test(id) || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(code) || !name) return null

  const menuResult = normalizePermissionList(role.menuPermissions, MENU_PERMISSION_SET)
  const buttonResult = normalizePermissionList(role.buttonPermissions, BUTTON_PERMISSION_SET)
  const createdAt = isIsoDate(role.createdAt) ? role.createdAt : nowIso()
  const updatedAt = isIsoDate(role.updatedAt) ? role.updatedAt : createdAt

  const normalized = {
    id,
    code,
    name,
    description: typeof role.description === 'string' ? role.description : '',
    builtIn: role.builtIn === true,
    status: role.status === ROLE_STATUS.DISABLED ? ROLE_STATUS.DISABLED : ROLE_STATUS.ENABLED,
    tagType: ROLE_TAG_TYPES.includes(role.tagType) ? role.tagType : 'primary',
    menuPermissions: menuResult.list,
    buttonPermissions: buttonResult.list,
    createdAt,
    updatedAt
  }

  if (isSuperAdminRole(normalized)) {
    normalized.id = SUPER_ADMIN_ROLE_ID
    normalized.code = SUPER_ADMIN_ROLE_CODE
    normalized.builtIn = true
    normalized.status = ROLE_STATUS.ENABLED
    normalized.menuPermissions = [...ALL_MENU_PERMISSIONS]
    normalized.buttonPermissions = [...ALL_BUTTON_PERMISSIONS]
  }

  const changed =
    JSON.stringify(normalized) !== JSON.stringify(role) ||
    menuResult.changed ||
    buttonResult.changed

  return { role: normalized, changed }
}

function normalizeRoles(value) {
  if (!Array.isArray(value)) {
    return {
      roles: clone(DEFAULT_ROLE_SEEDS),
      changed: true,
      reason: '角色列表缺失或格式错误'
    }
  }

  const roles = []
  const roleIds = new Set()
  const roleCodes = new Set()
  let changed = false

  value.forEach((item) => {
    const result = normalizeRole(item)
    if (!result) {
      changed = true
      return
    }
    if (result.changed) changed = true

    const { role } = result
    const codeKey = role.code.toLowerCase()
    if (roleIds.has(role.id) || roleCodes.has(codeKey)) {
      changed = true
      return
    }

    roleIds.add(role.id)
    roleCodes.add(codeKey)
    roles.push(role)
  })

  if (!roles.length) {
    return {
      roles: clone(DEFAULT_ROLE_SEEDS),
      changed: true,
      reason: '未找到有效角色数据'
    }
  }

  if (!roles.some((role) => role.id === SUPER_ADMIN_ROLE_ID)) {
    const superAdmin = DEFAULT_ROLE_SEEDS.find((role) => role.id === SUPER_ADMIN_ROLE_ID)
    roles.unshift(clone(superAdmin))
    changed = true
  }

  return {
    roles,
    changed,
    reason: changed ? '角色数据存在无效字段或重复项' : ''
  }
}

function normalizeUserRoles(value, roles) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { userRoles: {}, changed: true, reason: '用户角色关联格式错误' }
  }

  const validRoleIds = new Set(roles.map((role) => role.id))
  const userRoles = {}
  let changed = false

  Object.entries(value).forEach(([userId, roleIds]) => {
    if (!/^U\d+$/.test(userId) || !Array.isArray(roleIds)) {
      changed = true
      return
    }

    const uniqueRoleIds = Array.from(
      new Set(
        roleIds.filter(
          (roleId) =>
            typeof roleId === 'string' && roleId !== SUPER_ADMIN_ROLE_ID && validRoleIds.has(roleId)
        )
      )
    )

    if (uniqueRoleIds.length !== roleIds.length) changed = true
    if (uniqueRoleIds.length) userRoles[userId] = uniqueRoleIds
    else if (roleIds.length) changed = true
  })

  return {
    userRoles,
    changed,
    reason: changed ? '用户角色关联包含无效用户或已不存在角色' : ''
  }
}

function resolveLogModule(module, action) {
  if (LOG_MODULE_SET.has(module)) return module
  if (action.startsWith('auth:')) return LOG_MODULES.AUTH
  if (action.startsWith('role:')) return LOG_MODULES.ROLE
  if (action.startsWith('user-role:')) return LOG_MODULES.USER_ROLE
  if (action.startsWith('order:')) return LOG_MODULES.ORDER
  if (action.startsWith('product:')) return LOG_MODULES.PRODUCT
  if (action.startsWith('settings:')) return LOG_MODULES.SETTINGS
  return LOG_MODULES.SYSTEM
}

function normalizeLog(log) {
  if (!log || typeof log !== 'object' || Array.isArray(log)) return null
  if (typeof log.action !== 'string' || !log.action.trim()) return null
  if (typeof log.operatorName !== 'string' || !log.operatorName.trim()) return null

  const action = log.action.trim()
  const actionLabel =
    typeof log.actionLabel === 'string' && log.actionLabel.trim()
      ? log.actionLabel.trim()
      : LOG_ACTION_LABELS[action] || action
  const detail = typeof log.detail === 'string' ? log.detail : ''
  const description =
    typeof log.description === 'string' && log.description.trim()
      ? log.description.trim()
      : detail.trim() || actionLabel

  const normalized = {
    id: typeof log.id === 'string' && log.id.trim() ? log.id.trim() : createLogId(),
    module: resolveLogModule(log.module, action),
    moduleLabel: LOG_MODULE_LABELS[resolveLogModule(log.module, action)] || '系统维护',
    action,
    actionLabel,
    operatorId:
      typeof log.operatorId === 'string' && log.operatorId.trim() ? log.operatorId.trim() : '',
    operatorName: log.operatorName.trim(),
    operatorAccount: typeof log.operatorAccount === 'string' ? log.operatorAccount.trim() : '',
    targetType:
      typeof log.targetType === 'string' && log.targetType.trim() ? log.targetType.trim() : '',
    targetId: typeof log.targetId === 'string' ? log.targetId.trim() : '',
    targetName: typeof log.targetName === 'string' ? log.targetName.trim() : '',
    description,
    detail,
    result: LOG_RESULT_SET.has(log.result) ? log.result : LOG_RESULTS.SUCCESS,
    createdAt: isIsoDate(log.createdAt) ? log.createdAt : nowIso()
  }

  return {
    log: normalized,
    changed: JSON.stringify(normalized) !== JSON.stringify(log)
  }
}

function normalizeLogs(value) {
  if (!Array.isArray(value)) {
    return { logs: [], changed: true, reason: '操作日志格式错误' }
  }

  const logs = []
  let changed = false

  value.forEach((item) => {
    const result = normalizeLog(item)
    if (!result) {
      changed = true
      return
    }
    if (result.changed) changed = true
    logs.push(result.log)
  })

  return {
    logs,
    changed,
    reason: changed ? '操作日志包含无效字段' : ''
  }
}

export function createInitialRbacState() {
  return {
    version: RBAC_SCHEMA_VERSION,
    roles: clone(DEFAULT_ROLE_SEEDS),
    userRoles: clone(DEMO_USER_ROLE_ASSIGNMENTS),
    logs: [
      createOperationLog({
        action: LOG_ACTIONS.SYSTEM_INIT,
        targetType: 'system',
        targetName: 'RBAC 基础数据',
        detail: '初始化 5 个内置角色及 5 位演示用户的角色分配'
      })
    ]
  }
}

function normalizeState(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      state: createInitialRbacState(),
      changed: true,
      reason: 'RBAC 数据根节点格式错误'
    }
  }

  const roleResult = normalizeRoles(input.roles)
  const userRoleResult = normalizeUserRoles(input.userRoles, roleResult.roles)
  const logResult = normalizeLogs(input.logs)
  const versionChanged = input.version !== RBAC_SCHEMA_VERSION

  const reasons = [
    versionChanged
      ? `数据版本 ${input.version ?? '缺失'} 与当前版本 ${RBAC_SCHEMA_VERSION} 不一致`
      : '',
    roleResult.reason,
    userRoleResult.reason,
    logResult.reason
  ].filter(Boolean)

  return {
    state: {
      version: RBAC_SCHEMA_VERSION,
      roles: roleResult.roles,
      userRoles: userRoleResult.userRoles,
      logs: logResult.logs
    },
    changed: versionChanged || roleResult.changed || userRoleResult.changed || logResult.changed,
    reason: reasons.join('；')
  }
}

function persistState(state) {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.setItem(RBAC_STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function backupRawState(raw, reason) {
  const storage = getStorage()
  if (!storage || !raw) return ''

  const backupKey = `${RBAC_BACKUP_PREFIX}${Date.now()}-${logSequence}`
  try {
    storage.setItem(
      backupKey,
      JSON.stringify({
        backedUpAt: nowIso(),
        reason: reason || '数据校验未通过',
        payload: raw
      })
    )
    return backupKey
  } catch {
    return ''
  }
}

function ensureRbacStateResult() {
  const storage = getStorage()
  if (!storage) {
    return {
      success: false,
      state: createInitialRbacState(),
      message: '浏览器存储不可用，权限数据仅本次会话有效'
    }
  }

  let raw = null
  try {
    raw = storage.getItem(RBAC_STORAGE_KEY)
  } catch {
    return {
      success: false,
      state: createInitialRbacState(),
      message: '浏览器存储读取失败，权限数据仅本次会话有效'
    }
  }

  if (!raw) {
    const state = createInitialRbacState()
    const success = persistState(state)
    return {
      success,
      state,
      message: success ? '' : PERSIST_ERROR_MESSAGE
    }
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    const backupKey = backupRawState(raw, 'JSON 解析失败')
    const state = createInitialRbacState()
    if (!backupKey) {
      return { success: false, state, message: BACKUP_ERROR_MESSAGE }
    }
    state.logs.unshift(
      createOperationLog({
        action: LOG_ACTIONS.SYSTEM_REPAIR,
        targetType: 'system',
        targetName: 'RBAC 基础数据',
        detail: '检测到存储数据无法解析，已备份原始数据并重新初始化'
      })
    )
    const success = persistState(state)
    return {
      success,
      state,
      message: success ? '' : PERSIST_ERROR_MESSAGE
    }
  }

  const result = normalizeState(parsed)
  if (!result.changed) {
    return { success: true, state: result.state, message: '' }
  }

  const backupKey = backupRawState(raw, result.reason)
  if (!backupKey) {
    return { success: false, state: result.state, message: BACKUP_ERROR_MESSAGE }
  }

  result.state.logs.unshift(
    createOperationLog({
      action: LOG_ACTIONS.SYSTEM_REPAIR,
      targetType: 'system',
      targetName: 'RBAC 基础数据',
      detail: `已备份原始数据并完成修复：${result.reason || '数据结构升级'}`
    })
  )
  const success = persistState(result.state)
  return {
    success,
    state: result.state,
    message: success ? '' : PERSIST_ERROR_MESSAGE
  }
}

export function ensureRbacState() {
  return ensureRbacStateResult().state
}

export function initializeRbacState() {
  return ensureRbacStateResult()
}

export function readRbacState() {
  return ensureRbacState()
}

export function saveRbacState(state) {
  const result = normalizeState(state)
  const success = persistState(result.state)
  return {
    success,
    state: result.state,
    message: success ? '' : PERSIST_ERROR_MESSAGE
  }
}
