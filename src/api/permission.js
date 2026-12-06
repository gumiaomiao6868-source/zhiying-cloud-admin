import request from '@/utils/request'

export function getRoleList(params) {
  return request.get('/roles', { params })
}

export function createRole(data) {
  return request.post('/roles', data)
}

export function updateRole(id, data) {
  return request.put(`/roles/${id}`, data)
}

export function updateRolePermissions(id, data) {
  return request.put(`/roles/${id}/permissions`, data)
}

export function updateRoleStatus(id, status) {
  return request.patch(`/roles/${id}/status`, { status })
}

export function deleteRole(id) {
  return request.delete(`/roles/${id}`)
}
