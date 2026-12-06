import {
  ALL_BUTTON_PERMISSIONS,
  ALL_MENU_PERMISSIONS,
  MENU_PERMISSION_OPTIONS
} from '../constants/permission.js'
import { getUserInfo } from './auth.js'
import { getActiveRolesForUser, isSuperAdminUser } from './rbacSession.js'
import { readRbacState } from './rbacStorage.js'

function resolveUser(user) {
  return user === undefined ? getUserInfo() : user
}

function resolveState(state) {
  return state || readRbacState()
}

function collectPermissions(user, state, field) {
  if (!user) return []
  if (isSuperAdminUser(user)) {
    return field === 'menuPermissions'
      ? [...ALL_MENU_PERMISSIONS]
      : [...ALL_BUTTON_PERMISSIONS]
  }

  const permissions = new Set()
  getActiveRolesForUser(user, resolveState(state)).forEach((role) => {
    const list = Array.isArray(role[field]) ? role[field] : []
    list.forEach((permission) => permissions.add(permission))
  })

  const allowed = field === 'menuPermissions' ? ALL_MENU_PERMISSIONS : ALL_BUTTON_PERMISSIONS
  return allowed.filter((permission) => permissions.has(permission))
}

export function getUserMenuPermissions(user, state) {
  return collectPermissions(resolveUser(user), state, 'menuPermissions')
}

export function getUserButtonPermissions(user, state) {
  return collectPermissions(resolveUser(user), state, 'buttonPermissions')
}

export function hasPermission(permission, user, state) {
  if (typeof permission !== 'string' || !permission) return false
  const currentUser = resolveUser(user)
  if (isSuperAdminUser(currentUser)) return true

  return (
    getUserMenuPermissions(currentUser, state).includes(permission) ||
    getUserButtonPermissions(currentUser, state).includes(permission)
  )
}

export function hasAnyPermission(permissions, user, state) {
  const list = Array.isArray(permissions) ? permissions : [permissions]
  const validPermissions = list.filter((item) => typeof item === 'string' && item)
  if (!validPermissions.length) return false
  return validPermissions.some((permission) => hasPermission(permission, user, state))
}

export function hasAllPermissions(permissions, user, state) {
  const list = Array.isArray(permissions) ? permissions : [permissions]
  const validPermissions = list.filter((item) => typeof item === 'string' && item)
  if (!validPermissions.length) return false
  return validPermissions.every((permission) => hasPermission(permission, user, state))
}

export function getDefaultRoutePath(user, state) {
  const currentUser = resolveUser(user)
  if (!currentUser) return '/login'

  const menuPermissions = getUserMenuPermissions(currentUser, state)
  const firstMenu = MENU_PERMISSION_OPTIONS.find((item) => menuPermissions.includes(item.key))
  return firstMenu?.path || '/dashboard'
}
