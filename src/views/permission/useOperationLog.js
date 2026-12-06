import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { getOperationLogList } from '@/api/operationLog'
import { hasPermission } from '@/utils/permission'
import { onRbacChanged } from '@/utils/rbacEvents'
import { getDefaultPageSize } from '@/utils/systemSettings'

export function useOperationLog() {
  const loading = ref(false)
  const list = ref([])
  const total = ref(0)
  const query = reactive({
    operator: '',
    module: '',
    result: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(() =>
    Boolean(query.operator.trim() || query.module || query.result)
  )

  let requestSeq = 0
  let unsubscribeRbac = null

  async function fetchList() {
    if (!hasPermission('permission:log:view')) return
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getOperationLogList({
        page: query.page,
        pageSize: query.pageSize,
        operator: query.operator.trim(),
        module: query.module,
        result: query.result
      })
      if (seq !== requestSeq) return
      list.value = result.list || []
      total.value = result.total || 0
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
    query.operator = payload.operator ?? query.operator
    query.module = payload.module ?? query.module
    query.result = payload.result ?? query.result
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.operator = ''
    query.module = ''
    query.result = ''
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

  onMounted(() => {
    fetchList()
    unsubscribeRbac = onRbacChanged((detail) => {
      if (detail?.source === 'role' || detail?.source === 'user-role') {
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
    list,
    total,
    query,
    hasFilters,
    fetchList,
    handleSearch,
    handleReset,
    handlePageChange,
    handleSizeChange
  }
}
