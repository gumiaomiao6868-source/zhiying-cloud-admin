import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createUser,
  deleteUser as deleteUserRequest,
  getUserList,
  resetUsers as resetUsersRequest,
  updateUser
} from '@/api/user'
import { ensurePermission } from '@/utils/permissionGuard'
import { getDefaultPageSize } from '@/utils/systemSettings'

export function useUserList() {
  const loading = ref(false)
  const submitting = ref(false)
  const list = ref([])
  const total = ref(0)

  const query = reactive({
    name: '',
    phone: '',
    status: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(
    () => Boolean(query.name.trim() || query.phone.trim() || query.status)
  )

  let requestSeq = 0

  async function fetchList() {
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getUserList({
        page: query.page,
        pageSize: query.pageSize,
        name: query.name.trim(),
        phone: query.phone.trim(),
        status: query.status
      })
      if (seq !== requestSeq) return
      list.value = result.list
      total.value = result.total
    } catch {
      if (seq === requestSeq) {
        list.value = []
        total.value = 0
      }
    } finally {
      if (seq === requestSeq) loading.value = false
    }
  }

  function handleSearch() {
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.name = ''
    query.phone = ''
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

  async function saveUser(payload, id) {
    if (!ensurePermission(id ? 'user:edit' : 'user:create')) return false
    submitting.value = true
    try {
      if (id) {
        await updateUser(id, payload)
        ElMessage.success('用户信息已更新')
      } else {
        await createUser(payload)
        ElMessage.success('用户创建成功')
        query.page = 1
      }
      await fetchList()
      return true
    } catch {
      return false
    } finally {
      submitting.value = false
    }
  }

  async function removeUser(row) {
    if (!ensurePermission('user:delete')) return
    try {
      await ElMessageBox.confirm(
        `确定删除用户「${row.name}」吗？删除后该账号将无法登录平台，且操作不可恢复。`,
        '删除用户',
        {
          type: 'warning',
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          confirmButtonClass: 'el-button--danger'
        }
      )
    } catch {
      return
    }

    try {
      await deleteUserRequest(row.id)
      ElMessage.success('用户已删除')
      if (list.value.length === 1 && query.page > 1) {
        query.page -= 1
      }
      await fetchList()
    } catch {
      // 错误提示由请求拦截器统一处理
    }
  }

  async function restoreUsers() {
    if (!ensurePermission('user:reset')) return
    try {
      await ElMessageBox.confirm(
        '恢复后将覆盖当前所有新增、编辑和删除记录，还原为初次进入时的模拟数据，是否继续？',
        '恢复初始数据',
        {
          type: 'warning',
          confirmButtonText: '确认恢复',
          cancelButtonText: '取消',
          confirmButtonClass: 'el-button--danger'
        }
      )
    } catch {
      return
    }

    try {
      await resetUsersRequest()
      ElMessage.success('已恢复初始模拟数据')
      handleReset()
    } catch {
      // 错误提示由请求拦截器统一处理
    }
  }

  return {
    loading,
    submitting,
    list,
    total,
    query,
    hasFilters,
    fetchList,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange,
    saveUser,
    removeUser,
    restoreUsers
  }
}
