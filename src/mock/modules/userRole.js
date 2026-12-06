import {
  LOG_ACTIONS,
  LOG_MODULES,
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_ID
} from '@/constants/permission'
import { getUserButtonPermissions, getUserMenuPermissions } from '@/utils/permission'
import { recordOperationLog } from '@/utils/operationLog'
import { getEnabledRoles, BUILT_IN_ADMIN_PROFILE } from '@/utils/rbacSession'
import { readRbacState, saveRbacState } from '@/utils/rbacStorage'
import {
  getUserRoleIdsForUser,
  pruneUserRoleAssignments
} from '@/utils/userRoleStorage'
import { listUserRecords } from './user'

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function persistRbacState(state, config) {
  const result = saveRbacState(state)
  if (!result.success) {
    fail(config, '用户角色保存失败，请稍后重试', 500)
  }
  return result.state
}

function isBuiltInAdmin(userId, user) {
  return (
    userId === BUILT_IN_ADMIN_PROFILE.id ||
    String(user?.account || '').trim().toLowerCase() === BUILT_IN_ADMIN_PROFILE.username
  )
}

function findUserRecord(userId, config) {
  if (userId === BUILT_IN_ADMIN_PROFILE.id) {
    fail(config, '内置超级管理员身份由系统维护，不允许通过用户角色分配修改', 403)
  }

  const user = listUserRecords().find((item) => item.id === userId)
  if (!user) fail(config, '用户不存在或已被删除', 404)
  if (isBuiltInAdmin(userId, user)) {
    fail(config, '内置超级管理员身份由系统维护，不允许通过用户角色分配修改', 403)
  }
  return user
}

function toRoleSummary(role) {
  return {
    id: role.id,
    code: role.code,
    name: role.name,
    description: role.description || '',
    status: role.status
  }
}

function getRoleNames(roleIds, state) {
  return roleIds
    .map((roleId) => state.roles.find((role) => role.id === roleId)?.name)
    .filter(Boolean)
}

function hasSameRoleIds(left, right) {
  return left.length === right.length && left.every((roleId) => right.includes(roleId))
}

function decorateUser(user, state) {
  const roleIds = getUserRoleIdsForUser(user.id, state)
  const roles = roleIds
    .map((roleId) => state.roles.find((role) => role.id === roleId))
    .filter(Boolean)
    .map(toRoleSummary)

  return {
    ...user,
    roleIds,
    roles,
    roleCount: roles.length
  }
}

function normalizeRoleIds(input, state, config) {
  if (!Array.isArray(input)) fail(config, '角色列表格式不正确')
  if (input.some((roleId) => typeof roleId !== 'string' || !roleId)) {
    fail(config, '角色列表中包含无效数据')
  }
  if (new Set(input).size !== input.length) fail(config, '不允许重复关联同一个角色')
  if (input.includes(SUPER_ADMIN_ROLE_ID)) {
    fail(config, '普通用户不能分配超级管理员角色', 403)
  }

  input.forEach((roleId) => {
    const role = state.roles.find((item) => item.id === roleId)
    if (!role) fail(config, '角色不存在或已被删除')
    if (role.status !== ROLE_STATUS.ENABLED) {
      fail(config, `角色「${role.name}」已禁用，不能分配`)
    }
  })

  const selected = new Set(input)
  return state.roles.filter((role) => selected.has(role.id)).map((role) => role.id)
}

function queryUserRoles(params = {}) {
  const pruned = pruneUserRoleAssignments(listUserRecords().map((user) => user.id))
  const state = pruned.state
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize))
    ? Number(params.pageSize)
    : 10
  const name = String(params.name || '').trim().toLowerCase()
  const account = String(params.account || '').trim().toLowerCase()
  const status = params.status
  const roleId = String(params.roleId || '').trim()

  const decoratedUsers = listUserRecords().map((user) => decorateUser(user, state))
  const filtered = decoratedUsers
    .filter((user) => {
      if (name && !user.name.toLowerCase().includes(name)) return false
      if (account && !user.account.toLowerCase().includes(account)) return false
      if ((status === 'enabled' || status === 'disabled') && user.status !== status) return false
      if (roleId && !user.roleIds.includes(roleId)) return false
      return true
    })
    .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))

  const start = (page - 1) * pageSize
  const assignableRoleCount = state.roles.filter(
    (role) => role.id !== SUPER_ADMIN_ROLE_ID && role.status === ROLE_STATUS.ENABLED
  ).length

  return {
    list: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
    stats: {
      total: decoratedUsers.length,
      assignedUsers: decoratedUsers.filter((user) => user.roleCount > 0).length,
      unassignedUsers: decoratedUsers.filter((user) => !user.roleCount).length,
      assignableRoles: assignableRoleCount
    }
  }
}

function queryRoleOptions() {
  const state = readRbacState()
  const list = state.roles
    .filter((role) => role.id !== SUPER_ADMIN_ROLE_ID)
    .map(toRoleSummary)

  return {
    list,
    total: list.length,
    enabled: list.filter((role) => role.status === ROLE_STATUS.ENABLED).length
  }
}

function updateUserRoles(userId, body, config) {
  const user = findUserRecord(userId, config)
  if (user.status !== 'enabled') {
    fail(config, '该用户已被禁用，不能分配角色')
  }

  const state = readRbacState()
  const previousRoleIds = getUserRoleIdsForUser(userId, state)
  const roleIds = normalizeRoleIds(body.roleIds, state, config)
  const changed = !hasSameRoleIds(previousRoleIds, roleIds)

  if (roleIds.length) state.userRoles[userId] = roleIds
  else delete state.userRoles[userId]

  const savedState = persistRbacState(state, config)
  if (changed) {
    const roleNames = getRoleNames(roleIds, savedState)
    recordOperationLog({
      module: LOG_MODULES.USER_ROLE,
      action: roleIds.length ? LOG_ACTIONS.USER_ROLE_ASSIGN : LOG_ACTIONS.USER_ROLE_CLEAR,
      description: roleIds.length
        ? `将用户「${user.name}」（${user.account}）的角色调整为：${roleNames.join('、')}`
        : `解除用户「${user.name}」（${user.account}）的全部角色`,
      targetType: 'user',
      targetId: user.id,
      targetName: user.name
    })
  }
  return decorateUser(user, savedState)
}

function removeSingleRole(userId, roleId, config) {
  const user = findUserRecord(userId, config)
  if (roleId === SUPER_ADMIN_ROLE_ID) {
    fail(config, '普通用户不能关联超级管理员角色', 403)
  }

  const state = readRbacState()
  const role = state.roles.find((item) => item.id === roleId)
  if (!role) fail(config, '角色不存在或已被删除')

  const roleIds = getUserRoleIdsForUser(userId, state)
  if (!roleIds.includes(roleId)) fail(config, '该用户未关联此角色')

  const nextRoleIds = roleIds.filter((item) => item !== roleId)
  if (nextRoleIds.length) state.userRoles[userId] = nextRoleIds
  else delete state.userRoles[userId]

  const savedState = persistRbacState(state, config)
  recordOperationLog({
    module: LOG_MODULES.USER_ROLE,
    action: LOG_ACTIONS.USER_ROLE_REMOVE,
    description: `移除用户「${user.name}」（${user.account}）的角色「${role.name}」`,
    targetType: 'user',
    targetId: user.id,
    targetName: user.name
  })
  return decorateUser(user, savedState)
}

function clearUserRoles(userId, config) {
  const user = findUserRecord(userId, config)
  const state = readRbacState()
  const roleIds = getUserRoleIdsForUser(userId, state)
  const roleNames = getRoleNames(roleIds, state)

  if (Object.prototype.hasOwnProperty.call(state.userRoles, userId)) {
    delete state.userRoles[userId]
  }

  const savedState = persistRbacState(state, config)
  if (roleIds.length) {
    recordOperationLog({
      module: LOG_MODULES.USER_ROLE,
      action: LOG_ACTIONS.USER_ROLE_CLEAR,
      description: `解除用户「${user.name}」（${user.account}）的全部角色：${roleNames.join('、')}`,
      targetType: 'user',
      targetId: user.id,
      targetName: user.name
    })
  }
  return decorateUser(user, savedState)
}

function queryUserPermissions(userId, config) {
  const user = findUserRecord(userId, config)
  const state = readRbacState()
  const roleIds = getUserRoleIdsForUser(userId, state)
  const assignedRoles = roleIds
    .map((roleId) => state.roles.find((role) => role.id === roleId))
    .filter(Boolean)
  const activeRoles = getEnabledRoles(state, roleIds)
  const activeRoleIds = new Set(activeRoles.map((role) => role.id))
  const permissionUser = {
    id: user.id,
    name: user.name,
    username: user.account,
    isSuperAdmin: false
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      account: user.account,
      status: user.status
    },
    roleIds,
    assignedRoles: assignedRoles.map((role) => ({
      ...toRoleSummary(role),
      active: activeRoleIds.has(role.id)
    })),
    activeRoles: activeRoles.map(toRoleSummary),
    disabledRoles: assignedRoles
      .filter((role) => !activeRoleIds.has(role.id))
      .map(toRoleSummary),
    menuPermissions: getUserMenuPermissions(permissionUser, state),
    buttonPermissions: getUserButtonPermissions(permissionUser, state)
  }
}

export function handleUserRoleMock({ method, url, params, body, config }) {
  if (method === 'get' && url === '/user-roles') {
    return queryUserRoles(params)
  }

  if (method === 'get' && url === '/user-roles/role-options') {
    return queryRoleOptions()
  }

  const permissionMatch = url.match(/^\/user-roles\/([\w-]+)\/permissions$/)
  if (permissionMatch && method === 'get') {
    return queryUserPermissions(permissionMatch[1], config)
  }

  const clearMatch = url.match(/^\/user-roles\/([\w-]+)\/roles$/)
  if (clearMatch && method === 'delete') {
    return clearUserRoles(clearMatch[1], config)
  }

  const roleMatch = url.match(/^\/user-roles\/([\w-]+)\/roles\/([\w-]+)$/)
  if (roleMatch && method === 'delete') {
    return removeSingleRole(roleMatch[1], roleMatch[2], config)
  }

  const detailMatch = url.match(/^\/user-roles\/([\w-]+)$/)
  if (detailMatch && (method === 'put' || method === 'patch')) {
    return updateUserRoles(detailMatch[1], body, config)
  }

  return undefined
}
