import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createRole,
  deleteRole as deleteRoleRequest,
  getRoleList,
  updateRole,
  updateRolePermissions as updateRolePermissionsRequest,
  updateRoleStatus
} from '@/api/permission'
import {
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_CODE,
  SUPER_ADMIN_ROLE_ID
} from '@/constants/permission'
import { ensurePermission } from '@/utils/permissionGuard'
import { hasPermission } from '@/utils/permission'
import { notifyRbacChanged } from '@/utils/rbacEvents'
import { getDefaultPageSize } from '@/utils/systemSettings'

function isSuperAdminRole(role) {
  return role?.id === SUPER_ADMIN_ROLE_ID || role?.code === SUPER_ADMIN_ROLE_CODE
}

export function useRoleList() {
  const loading = ref(false)
  const submitting = ref(false)
  const statusUpdatingId = ref('')
  const list = ref([])
  const total = ref(0)
  const stats = ref({
    total: 0,
    enabled: 0,
    disabled: 0,
    assignedRoles: 0
  })

  const query = reactive({
    keyword: '',
    status: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(() => Boolean(query.keyword.trim() || query.status))

  let requestSeq = 0

  async function refreshListIfAllowed() {
    if (hasPermission('permission')) await fetchList()
  }

  async function fetchList() {
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getRoleList({
        page: query.page,
        pageSize: query.pageSize,
        keyword: query.keyword.trim(),
        status: query.status
      })
      if (seq !== requestSeq) return
      list.value = result.list
      total.value = result.total
      stats.value = result.stats || stats.value
    } catch {
      if (seq === requestSeq) {
        list.value = []
        total.value = 0
      }
    } finally {
      if (seq === requestSeq) loading.value = false
    }
  }

  function handleSearch(payload = {}) {
    query.keyword = payload.keyword ?? query.keyword
    query.status = payload.status ?? query.status
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.keyword = ''
    query.status = ''
    query.page = 1
    fetchList()
  }

  function handlePageChange(page) {
    query.page = page
    fetchList()
  }

  function handleSizeChange(pageSize) {
    query.pageSize = pageSize
    query.page = 1
    fetchList()
  }

  async function saveRole(payload, id) {
    if (!ensurePermission(id ? 'permission:role:edit' : 'permission:role:create')) {
      return false
    }
    if (id === SUPER_ADMIN_ROLE_ID) {
      ElMessage.warning('超级管理员角色受系统保护，不允许修改')
      return false
    }
    if (!id) {
      const hasPermissionPayload =
        (Array.isArray(payload.menuPermissions) && payload.menuPermissions.length > 0) ||
        (Array.isArray(payload.buttonPermissions) && payload.buttonPermissions.length > 0)
      if (hasPermissionPayload && !hasPermission('permission:role:grant')) {
        ElMessage.error('您没有权限配置角色权限')
        return false
      }
    }

    submitting.value = true
    try {
      if (id) {
        await updateRole(id, payload)
        ElMessage.success('角色信息已更新')
      } else {
        await createRole(payload)
        ElMessage.success('角色创建成功')
        query.page = 1
      }
      notifyRbacChanged({ source: 'role', action: id ? 'update' : 'create' })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    } finally {
      submitting.value = false
    }
  }

  async function updatePermissions(role, payload) {
    if (!ensurePermission('permission:role:grant')) return false
    if (isSuperAdminRole(role)) {
      ElMessage.warning('超级管理员角色权限不可修改')
      return false
    }

    submitting.value = true
    try {
      await updateRolePermissionsRequest(role.id, payload)
      ElMessage.success('角色权限已更新')
      notifyRbacChanged({
        source: 'role',
        action: 'grant',
        roleId: role.id
      })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    } finally {
      submitting.value = false
    }
  }

  async function toggleRoleStatus(row) {
    if (!ensurePermission('permission:role:status')) return false
    if (isSuperAdminRole(row)) {
      ElMessage.warning('超级管理员角色受系统保护，不允许禁用')
      return false
    }

    const nextStatus =
      row.status === ROLE_STATUS.ENABLED ? ROLE_STATUS.DISABLED : ROLE_STATUS.ENABLED
    const actionLabel = nextStatus === ROLE_STATUS.ENABLED ? '启用' : '禁用'
    const impact =
      nextStatus === ROLE_STATUS.DISABLED && row.userCount > 0
        ? `禁用后该角色将不再参与 ${row.userCount} 位关联用户的权限计算。`
        : ''

    try {
      await ElMessageBox.confirm(
        `确定${actionLabel}角色「${row.name}」吗？${impact}`,
        `${actionLabel}角色`,
        {
          type: 'warning',
          confirmButtonText: `确认${actionLabel}`,
          cancelButtonText: '取消'
        }
      )
    } catch {
      return false
    }

    statusUpdatingId.value = row.id
    try {
      await updateRoleStatus(row.id, nextStatus)
      ElMessage.success(`角色已${actionLabel}`)
      notifyRbacChanged({
        source: 'role',
        action: 'status',
        roleId: row.id,
        status: nextStatus
      })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    } finally {
      statusUpdatingId.value = ''
    }
  }

  async function removeRole(row) {
    if (!ensurePermission('permission:role:delete')) return false
    if (isSuperAdminRole(row)) {
      ElMessage.warning('超级管理员角色受系统保护，不允许删除')
      return false
    }

    if (row.userCount > 0) {
      try {
        await ElMessageBox.alert(
          `角色「${row.name}」已关联 ${row.userCount} 位用户，无法删除。请先解除用户关联后再试。`,
          '无法删除角色',
          {
            type: 'warning',
            confirmButtonText: '知道了'
          }
        )
      } catch {
        // 提示框关闭即可
      }
      return false
    }

    try {
      await ElMessageBox.confirm(
        `确定删除角色「${row.name}」吗？删除后该角色配置将不可恢复。`,
        '删除角色',
        {
          type: 'warning',
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          confirmButtonClass: 'el-button--danger'
        }
      )
    } catch {
      return false
    }

    try {
      await deleteRoleRequest(row.id)
      ElMessage.success('角色已删除')
      if (list.value.length === 1 && query.page > 1) {
        query.page -= 1
      }
      notifyRbacChanged({ source: 'role', action: 'delete', roleId: row.id })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    }
  }

  return {
    loading,
    submitting,
    statusUpdatingId,
    list,
    total,
    stats,
    query,
    hasFilters,
    fetchList,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange,
    saveRole,
    updatePermissions,
    toggleRoleStatus,
    removeRole
  }
}
