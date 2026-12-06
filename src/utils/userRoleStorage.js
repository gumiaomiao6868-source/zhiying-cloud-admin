import { SUPER_ADMIN_ROLE_ID } from '../constants/permission.js'
import { readRbacState, saveRbacState } from './rbacStorage.js'

function normalizeRoleIds(value) {
  if (!Array.isArray(value)) return []
  return Array.from(
    new Set(
      value.filter(
        (roleId) => typeof roleId === 'string' && roleId && roleId !== SUPER_ADMIN_ROLE_ID
      )
    )
  )
}

function isSameList(left, right) {
  return left.length === right.length && left.every((item, index) => item === right[index])
}

export function getUserRoleIdsForUser(userId, state) {
  if (!userId || !state?.userRoles) return []
  return normalizeRoleIds(state.userRoles[userId])
}

export function removeUserRoleAssignments(userId) {
  if (!userId) return false
  const state = readRbacState()
  if (!Object.prototype.hasOwnProperty.call(state.userRoles, userId)) return false

  delete state.userRoles[userId]
  return saveRbacState(state).success
}

export function pruneUserRoleAssignments(validUserIds) {
  const state = readRbacState()
  const validIds = new Set(Array.isArray(validUserIds) ? validUserIds : [])
  let changed = false

  Object.entries(state.userRoles).forEach(([userId, roleIds]) => {
    if (!validIds.has(userId)) {
      delete state.userRoles[userId]
      changed = true
      return
    }

    const normalized = normalizeRoleIds(roleIds)
    if (!isSameList(normalized, roleIds)) {
      if (normalized.length) state.userRoles[userId] = normalized
      else delete state.userRoles[userId]
      changed = true
    }
  })

  if (!changed) return { changed: false, state }
  return { changed: true, state: saveRbacState(state).state }
}
