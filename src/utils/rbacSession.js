import {
  DEFAULT_DEPARTMENT,
  ROLE_DEPARTMENT_MAP,
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_ID
} from '../constants/permission.js'

export const BUILT_IN_ADMIN_ACCOUNT = 'admin'
export const BUILT_IN_ADMIN_PASSWORD = '123456'

export const BUILT_IN_ADMIN_PROFILE = {
  id: 'U10000',
  name: '林知远',
  username: BUILT_IN_ADMIN_ACCOUNT,
  role: '超级管理员',
  roleIds: [SUPER_ADMIN_ROLE_ID],
  isSuperAdmin: true,
  department: DEFAULT_DEPARTMENT
}

function failure(message, status = 401) {
  return { ok: false, status, message }
}

export function isSuperAdminUser(user) {
  if (!user || typeof user !== 'object') return false
  if (user.username !== BUILT_IN_ADMIN_ACCOUNT) return false
  return user.isSuperAdmin === true || !user.id || user.id === BUILT_IN_ADMIN_PROFILE.id
}

export function createSuperAdminSession() {
  return {
    ...BUILT_IN_ADMIN_PROFILE,
    roleIds: [...BUILT_IN_ADMIN_PROFILE.roleIds]
  }
}

export function getAssignedRoleIds(state, userId) {
  const assignment = state?.userRoles?.[userId]
  if (!Array.isArray(assignment)) return []
  return Array.from(
    new Set(
      assignment.filter(
        (roleId) => typeof roleId === 'string' && roleId !== SUPER_ADMIN_ROLE_ID
      )
    )
  )
}

export function getEnabledRoles(state, roleIds = []) {
  const ids = new Set(Array.isArray(roleIds) ? roleIds : [])
  if (!state || !Array.isArray(state.roles)) return []
  return state.roles.filter(
    (role) => ids.has(role.id) && role.status === ROLE_STATUS.ENABLED
  )
}

export function getActiveRolesForUser(user, state) {
  if (!user || isSuperAdminUser(user)) return []
  return getEnabledRoles(state, getAssignedRoleIds(state, user.id))
}

export function buildOrdinaryUserSession(user, state) {
  if (!user) return failure('用户不存在或已被删除', 401)
  if (user.status === 'disabled') {
    return failure('该账号已被禁用，请联系管理员', 403)
  }

  const roleIds = getAssignedRoleIds(state, user.id)
  if (!roleIds.length) {
    return failure('该账号暂未分配角色，请联系管理员', 403)
  }

  const enabledRoles = getEnabledRoles(state, roleIds)
  if (!enabledRoles.length) {
    return failure('该账号的角色均已禁用，请联系管理员', 403)
  }

  const menuPermissions = new Set()
  enabledRoles.forEach((role) => {
    if (!Array.isArray(role.menuPermissions)) return
    role.menuPermissions.forEach((permission) => menuPermissions.add(permission))
  })
  if (!menuPermissions.size) {
    return failure('该账号未配置任何菜单权限，请联系管理员', 403)
  }

  return {
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      username: user.account,
      role: enabledRoles.map((role) => role.name).join('、'),
      roleIds,
      isSuperAdmin: false,
      department: ROLE_DEPARTMENT_MAP[enabledRoles[0].id] || DEFAULT_DEPARTMENT
    }
  }
}

export function authenticateAccount({ username, password, state, findUser }) {
  const account = String(username || '').trim().toLowerCase()

  if (!account || !password) {
    return failure('请输入账号和密码')
  }

  if (account === BUILT_IN_ADMIN_ACCOUNT) {
    if (String(password) !== BUILT_IN_ADMIN_PASSWORD) {
      return failure('用户名或密码错误')
    }
    return { ok: true, user: createSuperAdminSession() }
  }

  const user = typeof findUser === 'function' ? findUser(account) : null
  if (!user || String(password) !== String(user.password)) {
    return failure('用户名或密码错误')
  }

  return buildOrdinaryUserSession(user, state)
}

export function validateSessionUser(user, state) {
  if (isSuperAdminUser(user)) {
    return { valid: true, user: createSuperAdminSession() }
  }

  if (!user || typeof user !== 'object') {
    return { valid: false, user: null, message: '登录信息缺失，请重新登录' }
  }

  if (
    typeof user.id !== 'string' ||
    !/^U\d+$/.test(user.id) ||
    typeof user.name !== 'string' ||
    !user.name.trim() ||
    typeof user.username !== 'string' ||
    !user.username.trim()
  ) {
    return { valid: false, user: null, message: '登录信息无效，请重新登录' }
  }

  if (!Array.isArray(user.roleIds) || !user.roleIds.length) {
    return { valid: false, user: null, message: '当前账号未分配有效角色，请重新登录' }
  }

  const roleIds = getAssignedRoleIds(state, user.id)
  const enabledRoles = getEnabledRoles(state, roleIds)
  if (!roleIds.length || !enabledRoles.length) {
    return { valid: false, user: null, message: '当前账号的角色已失效，请重新登录' }
  }

  return {
    valid: true,
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      role: enabledRoles.map((role) => role.name).join('、'),
      roleIds,
      isSuperAdmin: false,
      department: ROLE_DEPARTMENT_MAP[enabledRoles[0].id] || DEFAULT_DEPARTMENT
    }
  }
}
