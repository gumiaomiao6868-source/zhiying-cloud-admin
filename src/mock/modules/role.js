import {
  LOG_ACTIONS,
  LOG_MODULES,
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_CODE,
  SUPER_ADMIN_ROLE_ID
} from '@/constants/permission'
import { hasPermission } from '@/utils/permission'
import { recordOperationLog } from '@/utils/operationLog'
import { readRbacState, saveRbacState } from '@/utils/rbacStorage'
import { validateRolePermissions } from '@/utils/rolePermission'
import { pruneUserRoleAssignments } from '@/utils/userRoleStorage'
import { listUserRecordIds } from './user'

const ROLE_CODE_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{1,31}$/

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function isSuperAdminRole(role) {
  return role.id === SUPER_ADMIN_ROLE_ID || role.code === SUPER_ADMIN_ROLE_CODE
}

function findRole(state, id) {
  return state.roles.find((role) => role.id === id)
}

function countAssignedUsers(state, roleId, validUserIds) {
  return Object.entries(state.userRoles || {}).filter(
    ([userId, roleIds]) =>
      validUserIds.has(userId) &&
      Array.isArray(roleIds) &&
      roleIds.includes(roleId)
  ).length
}

function toPublicRole(role, state, validUserIds = new Set(listUserRecordIds())) {
  return {
    ...role,
    userCount: countAssignedUsers(state, role.id, validUserIds)
  }
}

function persistState(state, config) {
  const result = saveRbacState(state)
  if (!result.success) {
    fail(config, result.message || '权限数据保存失败，请稍后重试', 500)
  }
  return result.state
}

function nextRoleId(roles) {
  const maxId = roles.reduce((max, role) => {
    const numericId = Number(String(role.id).replace(/^R/, ''))
    return Number.isFinite(numericId) ? Math.max(max, numericId) : max
  }, 1000)
  return `R${maxId + 1}`
}

function normalizeStatus(value, fallback = ROLE_STATUS.ENABLED, config) {
  if (value === undefined) return fallback
  if (value === ROLE_STATUS.ENABLED || value === ROLE_STATUS.DISABLED) return value
  fail(config, '角色状态不正确')
}

function normalizeName(value, config) {
  const name = String(value || '').trim()
  if (!name) fail(config, '请输入角色名称')
  if (name.length < 2 || name.length > 20) fail(config, '角色名称长度需为 2-20 个字符')
  return name
}

function normalizeCode(value, config) {
  const code = String(value || '').trim()
  if (!code) fail(config, '请输入角色编码')
  if (!ROLE_CODE_PATTERN.test(code)) {
    fail(config, '角色编码需以字母开头，由 2-32 位字母、数字、下划线或短横线组成')
  }
  return code
}

function normalizeDescription(value) {
  const description = String(value || '').trim()
  if (description.length > 100) {
    return { valid: false, description }
  }
  return { valid: true, description }
}

function assertCodeAvailable(roles, code, excludeId, config) {
  const duplicated = roles.some(
    (role) => role.code.toLowerCase() === code.toLowerCase() && role.id !== excludeId
  )
  if (duplicated) fail(config, `角色编码「${code}」已存在，请更换后重试`)
}

function validatePermissions(menuPermissions, buttonPermissions, config) {
  const result = validateRolePermissions(menuPermissions, buttonPermissions)
  if (!result.valid) fail(config, result.message)
  return {
    menuPermissions: result.menuPermissions,
    buttonPermissions: result.buttonPermissions
  }
}

function queryRoles(params = {}) {
  const validUserIds = new Set(listUserRecordIds())
  pruneUserRoleAssignments([...validUserIds])
  const state = readRbacState()
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize))
    ? Number(params.pageSize)
    : 10
  const keyword = String(params.keyword || '').trim().toLowerCase()
  const status = params.status

  const filtered = state.roles.filter((role) => {
    if (keyword) {
      const haystack = `${role.name} ${role.code} ${role.description || ''}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    if (
      (status === ROLE_STATUS.ENABLED || status === ROLE_STATUS.DISABLED) &&
      role.status !== status
    ) {
      return false
    }
    return true
  })

  const start = (page - 1) * pageSize
  return {
    list: filtered
      .slice(start, start + pageSize)
      .map((role) => toPublicRole(role, state, validUserIds)),
    total: filtered.length,
    page,
    pageSize,
    stats: {
      total: state.roles.length,
      enabled: state.roles.filter((role) => role.status === ROLE_STATUS.ENABLED).length,
      disabled: state.roles.filter((role) => role.status === ROLE_STATUS.DISABLED).length,
      assignedRoles: new Set(
        Object.entries(state.userRoles || {})
          .filter(([userId]) => validUserIds.has(userId))
          .flatMap(([, roleIds]) => (Array.isArray(roleIds) ? roleIds : []))
      ).size
    }
  }
}

function createRoleRecord(body, config) {
  const state = readRbacState()
  const name = normalizeName(body.name, config)
  const code = normalizeCode(body.code, config)
  assertCodeAvailable(state.roles, code, null, config)

  const descriptionResult = normalizeDescription(body.description)
  if (!descriptionResult.valid) fail(config, '角色描述不能超过 100 个字符')

  const hasPermissionPayload =
    (Array.isArray(body.menuPermissions) && body.menuPermissions.length > 0) ||
    (Array.isArray(body.buttonPermissions) && body.buttonPermissions.length > 0)
  if (hasPermissionPayload && !hasPermission('permission:role:grant')) {
    fail(config, '您没有权限配置角色权限', 403)
  }

  const permissions = validatePermissions(
    body.menuPermissions,
    body.buttonPermissions,
    config
  )
  const now = new Date().toISOString()
  const role = {
    id: nextRoleId(state.roles),
    code,
    name,
    description: descriptionResult.description,
    builtIn: false,
    status: normalizeStatus(body.status, ROLE_STATUS.ENABLED, config),
    tagType: 'primary',
    menuPermissions: permissions.menuPermissions,
    buttonPermissions: permissions.buttonPermissions,
    createdAt: now,
    updatedAt: now
  }

  state.roles.unshift(role)
  const savedState = persistState(state, config)
  recordOperationLog({
    module: LOG_MODULES.ROLE,
    action: LOG_ACTIONS.ROLE_CREATE,
    description: `新增角色「${role.name}」（${role.code}）`,
    targetType: 'role',
    targetId: role.id,
    targetName: role.name
  })
  return toPublicRole(findRole(savedState, role.id), savedState)
}

function updateRoleRecord(id, body, config) {
  const state = readRbacState()
  const role = findRole(state, id)
  if (!role) fail(config, '角色不存在或已被删除', 404)
  if (isSuperAdminRole(role)) {
    fail(config, '超级管理员角色受系统保护，不允许修改', 403)
  }

  if (body.menuPermissions !== undefined || body.buttonPermissions !== undefined) {
    fail(config, '请通过权限配置接口修改角色权限')
  }

  if (body.code !== undefined && String(body.code).trim() !== role.code) {
    fail(config, '角色编码创建后不可修改')
  }

  const name = normalizeName(body.name ?? role.name, config)
  const descriptionResult = normalizeDescription(body.description ?? role.description)
  if (!descriptionResult.valid) fail(config, '角色描述不能超过 100 个字符')

  const status = normalizeStatus(body.status, role.status, config)
  if (status !== role.status && !hasPermission('permission:role:status')) {
    fail(config, '您没有权限修改角色状态', 403)
  }

  role.name = name
  role.description = descriptionResult.description
  role.status = status
  role.updatedAt = new Date().toISOString()

  const savedState = persistState(state, config)
  recordOperationLog({
    module: LOG_MODULES.ROLE,
    action: LOG_ACTIONS.ROLE_UPDATE,
    description: `编辑角色「${role.name}」`,
    targetType: 'role',
    targetId: role.id,
    targetName: role.name
  })
  return toPublicRole(findRole(savedState, role.id), savedState)
}

function updateRolePermissionsRecord(id, body, config) {
  const state = readRbacState()
  const role = findRole(state, id)
  if (!role) fail(config, '角色不存在或已被删除', 404)
  if (isSuperAdminRole(role)) {
    fail(config, '超级管理员角色权限不可修改', 403)
  }

  const permissions = validatePermissions(
    body.menuPermissions,
    body.buttonPermissions,
    config
  )
  role.menuPermissions = permissions.menuPermissions
  role.buttonPermissions = permissions.buttonPermissions
  role.updatedAt = new Date().toISOString()

  const savedState = persistState(state, config)
  recordOperationLog({
    module: LOG_MODULES.ROLE,
    action: LOG_ACTIONS.ROLE_GRANT,
    description: `修改角色「${role.name}」权限：${permissions.menuPermissions.length} 个菜单、${permissions.buttonPermissions.length} 个按钮`,
    targetType: 'role',
    targetId: role.id,
    targetName: role.name
  })
  return toPublicRole(findRole(savedState, role.id), savedState)
}

function updateRoleStatusRecord(id, body, config) {
  const state = readRbacState()
  const role = findRole(state, id)
  if (!role) fail(config, '角色不存在或已被删除', 404)
  if (isSuperAdminRole(role)) {
    fail(config, '超级管理员角色受系统保护，不允许禁用', 403)
  }

  const status = body.status
  if (status !== ROLE_STATUS.ENABLED && status !== ROLE_STATUS.DISABLED) {
    fail(config, '角色状态不正确')
  }

  role.status = status
  role.updatedAt = new Date().toISOString()

  const savedState = persistState(state, config)
  recordOperationLog({
    module: LOG_MODULES.ROLE,
    action: LOG_ACTIONS.ROLE_STATUS,
    description: `${status === ROLE_STATUS.ENABLED ? '启用' : '禁用'}角色「${role.name}」`,
    targetType: 'role',
    targetId: role.id,
    targetName: role.name
  })
  return toPublicRole(findRole(savedState, role.id), savedState)
}

function deleteRoleRecord(id, config) {
  const state = readRbacState()
  const index = state.roles.findIndex((role) => role.id === id)
  if (index === -1) fail(config, '角色不存在或已被删除', 404)

  const role = state.roles[index]
  if (isSuperAdminRole(role)) {
    fail(config, '超级管理员角色受系统保护，不允许删除', 403)
  }

  const userCount = countAssignedUsers(state, role.id, new Set(listUserRecordIds()))
  if (userCount > 0) {
    fail(
      config,
      `该角色已关联 ${userCount} 位用户，无法删除，请先解除用户关联`
    )
  }

  state.roles.splice(index, 1)
  persistState(state, config)
  recordOperationLog({
    module: LOG_MODULES.ROLE,
    action: LOG_ACTIONS.ROLE_DELETE,
    description: `删除角色「${role.name}」（${role.code}）`,
    targetType: 'role',
    targetId: role.id,
    targetName: role.name
  })
  return { id }
}

export function handleRoleMock({ method, url, params, body, config }) {
  if (method === 'get' && url === '/roles') {
    return queryRoles(params)
  }

  if (method === 'post' && url === '/roles') {
    return createRoleRecord(body, config)
  }

  const permissionMatch = url.match(/^\/roles\/([\w-]+)\/permissions$/)
  if (permissionMatch && (method === 'put' || method === 'patch')) {
    return updateRolePermissionsRecord(permissionMatch[1], body, config)
  }

  const statusMatch = url.match(/^\/roles\/([\w-]+)\/status$/)
  if (statusMatch && (method === 'put' || method === 'patch')) {
    return updateRoleStatusRecord(statusMatch[1], body, config)
  }

  const detailMatch = url.match(/^\/roles\/([\w-]+)$/)
  if (detailMatch) {
    const id = detailMatch[1]
    if (method === 'put' || method === 'patch') {
      return updateRoleRecord(id, body, config)
    }
    if (method === 'delete') {
      return deleteRoleRecord(id, config)
    }
  }

  return undefined
}
