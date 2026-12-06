import request from '@/utils/request'

export function getUserRoleList(params) {
  return request.get('/user-roles', { params })
}

export function getAssignableRoleOptions() {
  return request.get('/user-roles/role-options')
}

export function getUserRolePermissions(userId) {
  return request.get(`/user-roles/${userId}/permissions`)
}

export function saveUserRoles(userId, roleIds) {
  return request.put(`/user-roles/${userId}`, { roleIds })
}

export function removeUserRole(userId, roleId) {
  return request.delete(`/user-roles/${userId}/roles/${roleId}`)
}

export function clearUserRoles(userId) {
  return request.delete(`/user-roles/${userId}/roles`)
}
