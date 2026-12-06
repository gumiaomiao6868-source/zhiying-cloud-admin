import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  cancelOrder as cancelOrderRequest,
  completeOrder as completeOrderRequest,
  confirmOrderPayment,
  getOrderList,
  refundOrder as refundOrderRequest,
  resetOrders as resetOrdersRequest,
  shipOrder as shipOrderRequest
} from '@/api/order'
import { ensurePermission } from '@/utils/permissionGuard'
import { getDefaultPageSize } from '@/utils/systemSettings'

function createEmptyStats() {
  return {
    total: 0,
    pendingPayment: 0,
    pendingShipment: 0,
    shipping: 0,
    completed: 0,
    cancelled: 0,
    refunded: 0,
    paidOrders: 0,
    sales: 0
  }
}

export function useOrderList() {
  const loading = ref(false)
  const actionLoadingId = ref('')
  const list = ref([])
  const total = ref(0)
  const stats = ref(createEmptyStats())

  const query = reactive({
    keyword: '',
    status: '',
    startDate: '',
    endDate: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(() =>
    Boolean(
      query.keyword.trim() || query.status || query.startDate || query.endDate
    )
  )
  const submitting = computed(() => Boolean(actionLoadingId.value))

  let requestSeq = 0

  async function fetchList() {
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getOrderList({
        page: query.page,
        pageSize: query.pageSize,
        keyword: query.keyword.trim(),
        status: query.status,
        startDate: query.startDate,
        endDate: query.endDate
      })
      if (seq !== requestSeq) return
      list.value = result.list
      total.value = result.total
      stats.value = result.stats
    } catch {
      if (seq === requestSeq) {
        list.value = []
        total.value = 0
      }
    } finally {
      if (seq === requestSeq) loading.value = false
    }
  }

  function handleSearch(filters) {
    if (filters && typeof filters === 'object') {
      query.keyword = filters.keyword ?? ''
      query.status = filters.status ?? ''
      query.startDate = filters.startDate ?? ''
      query.endDate = filters.endDate ?? ''
    }
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.keyword = ''
    query.status = ''
    query.startDate = ''
    query.endDate = ''
    query.page = 1
    fetchList()
  }

  function handleStatusChange(status) {
    query.status = status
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

  async function runAction(id, request) {
    if (actionLoadingId.value) return false
    actionLoadingId.value = id
    try {
      const updated = await request()
      await fetchList()
      return updated
    } catch {
      return false
    } finally {
      actionLoadingId.value = ''
    }
  }

  async function confirmPayment(row) {
    if (!ensurePermission('order:pay')) return false
    try {
      await ElMessageBox.confirm(
        `确认已收到订单「${row.orderNo}」的付款吗？确认后订单将进入待发货状态。`,
        '确认收款',
        {
          type: 'warning',
          confirmButtonText: '确认收款',
          cancelButtonText: '取消'
        }
      )
    } catch {
      return false
    }

    const updated = await runAction(row.id, () => confirmOrderPayment(row.id))
    if (updated) ElMessage.success('已确认收款，订单进入待发货状态')
    return updated
  }

  async function shipOrder(row, payload) {
    if (!ensurePermission('order:ship')) return false
    const updated = await runAction(row.id, () => shipOrderRequest(row.id, payload))
    if (updated) ElMessage.success('订单已发货')
    return updated
  }

  async function completeOrder(row) {
    if (!ensurePermission('order:complete')) return false
    try {
      await ElMessageBox.confirm(
        `确认订单「${row.orderNo}」已完成吗？确认后将进入已完成状态。`,
        '确认完成',
        {
          type: 'warning',
          confirmButtonText: '确认完成',
          cancelButtonText: '取消'
        }
      )
    } catch {
      return false
    }

    const updated = await runAction(row.id, () => completeOrderRequest(row.id))
    if (updated) ElMessage.success('订单已完成')
    return updated
  }

  async function cancelOrder(row, payload) {
    if (!ensurePermission('order:cancel')) return false
    const updated = await runAction(row.id, () => cancelOrderRequest(row.id, payload))
    if (updated) ElMessage.success('订单已取消')
    return updated
  }

  async function refundOrder(row, payload) {
    if (!ensurePermission('order:refund')) return false
    const updated = await runAction(row.id, () => refundOrderRequest(row.id, payload))
    if (updated) ElMessage.success('退款处理完成')
    return updated
  }

  async function restoreOrders() {
    if (!ensurePermission('order:reset')) return false
    try {
      await ElMessageBox.confirm(
        '恢复后将覆盖当前所有订单状态变更与退款记录，还原为初次进入时的模拟订单数据，是否继续？',
        '恢复初始数据',
        {
          type: 'warning',
          confirmButtonText: '确认恢复',
          cancelButtonText: '取消',
          confirmButtonClass: 'el-button--danger'
        }
      )
    } catch {
      return false
    }

    try {
      await resetOrdersRequest()
      ElMessage.success('已恢复初始订单数据')
      handleReset()
      return true
    } catch {
      return false
    }
  }

  return {
    loading,
    actionLoadingId,
    submitting,
    list,
    total,
    stats,
    query,
    hasFilters,
    fetchList,
    handleSearch,
    handleReset,
    handleStatusChange,
    handlePageChange,
    handleSizeChange,
    confirmPayment,
    shipOrder,
    completeOrder,
    cancelOrder,
    refundOrder,
    restoreOrders
  }
}
