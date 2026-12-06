import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  clearUserRoles as clearUserRolesRequest,
  getAssignableRoleOptions,
  getUserRoleList,
  getUserRolePermissions,
  removeUserRole as removeUserRoleRequest,
  saveUserRoles as saveUserRolesRequest
} from '@/api/userRole'
import { SUPER_ADMIN_ROLE_ID } from '@/constants/permission'
import { hasPermission } from '@/utils/permission'
import { ensurePermission } from '@/utils/permissionGuard'
import { notifyRbacChanged, onRbacChanged } from '@/utils/rbacEvents'
import { getDefaultPageSize } from '@/utils/systemSettings'

export function useUserRoleList() {
  const loading = ref(false)
  const submitting = ref(false)
  const optionsLoading = ref(false)
  const list = ref([])
  const total = ref(0)
  const roleOptions = ref([])
  const stats = ref({
    total: 0,
    assignedUsers: 0,
    unassignedUsers: 0,
    assignableRoles: 0
  })

  const query = reactive({
    name: '',
    account: '',
    roleId: '',
    status: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(() =>
    Boolean(query.name.trim() || query.account.trim() || query.roleId || query.status)
  )

  let requestSeq = 0
  let unsubscribeRbac = null

  async function refreshListIfAllowed() {
    if (hasPermission('permission')) await fetchList()
  }

  async function fetchList() {
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getUserRoleList({
        page: query.page,
        pageSize: query.pageSize,
        name: query.name.trim(),
        account: query.account.trim(),
        roleId: query.roleId,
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

  async function fetchRoleOptions() {
    optionsLoading.value = true
    try {
      const result = await getAssignableRoleOptions()
      roleOptions.value = result.list || []
    } catch {
      roleOptions.value = []
    } finally {
      optionsLoading.value = false
    }
  }

  function handleSearch(payload = {}) {
    query.name = payload.name ?? query.name
    query.account = payload.account ?? query.account
    query.roleId = payload.roleId ?? query.roleId
    query.status = payload.status ?? query.status
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.name = ''
    query.account = ''
    query.roleId = ''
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

  async function loadUserPermissions(userId) {
    return getUserRolePermissions(userId)
  }

  async function saveRoles(row, roleIds) {
    if (!ensurePermission('permission:user-role:assign')) return false
    if (row.status !== 'enabled') {
      ElMessage.warning('该用户已被禁用，不能分配角色')
      return false
    }

    submitting.value = true
    try {
      await saveUserRolesRequest(row.id, roleIds)
      ElMessage.success('用户角色已更新')
      notifyRbacChanged({
        source: 'user-role',
        action: 'assign',
        userId: row.id
      })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    } finally {
      submitting.value = false
    }
  }

  async function removeSingleRole(row, role) {
    if (!ensurePermission('permission:user-role:assign')) return false
    if (!role || role.id === SUPER_ADMIN_ROLE_ID) {
      ElMessage.warning('超级管理员身份由系统维护，不允许修改')
      return false
    }

    try {
      await ElMessageBox.confirm(
        `确定从用户「${row.name}」移除角色「${role.name}」吗？移除后该用户的相关权限将立即失效。`,
        '移除角色',
        {
          type: 'warning',
          confirmButtonText: '确认移除',
          cancelButtonText: '取消'
        }
      )
    } catch {
      return false
    }

    submitting.value = true
    try {
      await removeUserRoleRequest(row.id, role.id)
      ElMessage.success('角色关联已移除')
      notifyRbacChanged({
        source: 'user-role',
        action: 'remove-role',
        userId: row.id,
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

  async function clearRoles(row) {
    if (!ensurePermission('permission:user-role:assign')) return false
    if (!row.roleCount) return false

    try {
      await ElMessageBox.confirm(
        `确定解除用户「${row.name}」的全部角色吗？解除后该用户将失去所有业务访问权限，若为当前登录用户将立即退出登录。`,
        '解除全部角色',
        {
          type: 'warning',
          confirmButtonText: '确认解除',
          cancelButtonText: '取消',
          confirmButtonClass: 'el-button--danger'
        }
      )
    } catch {
      return false
    }

    submitting.value = true
    try {
      await clearUserRolesRequest(row.id)
      ElMessage.success('已解除全部角色关联')
      notifyRbacChanged({
        source: 'user-role',
        action: 'clear',
        userId: row.id
      })
      await refreshListIfAllowed()
      return true
    } catch {
      return false
    } finally {
      submitting.value = false
    }
  }

  onMounted(() => {
    fetchList()
    fetchRoleOptions()
    unsubscribeRbac = onRbacChanged((detail) => {
      if (detail?.source === 'role' && hasPermission('permission')) {
        fetchRoleOptions()
        fetchList()
      }
    })
  })

  onBeforeUnmount(() => {
    unsubscribeRbac?.()
    unsubscribeRbac = null
  })

  return {
    loading,
    submitting,
    optionsLoading,
    list,
    total,
    roleOptions,
    stats,
    query,
    hasFilters,
    fetchList,
    fetchRoleOptions,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange,
    loadUserPermissions,
    saveRoles,
    removeSingleRole,
    clearRoles
  }
}
