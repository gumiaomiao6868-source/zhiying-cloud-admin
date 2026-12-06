import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createProduct,
  deleteProduct as deleteProductRequest,
  getProductList,
  resetProducts as resetProductsRequest,
  updateProduct,
  updateProductStatus,
  updateProductStock
} from '@/api/product'
import {
  LOW_STOCK_THRESHOLD,
  PRODUCT_STATUS
} from '@/constants/product'
import { ensurePermission } from '@/utils/permissionGuard'
import { getDefaultPageSize } from '@/utils/systemSettings'

function createEmptyStats() {
  return {
    total: 0,
    onSale: 0,
    offSale: 0,
    lowStock: 0,
    outOfStock: 0,
    threshold: LOW_STOCK_THRESHOLD
  }
}

export function useProductList() {
  const loading = ref(false)
  const submitting = ref(false)
  const stockSubmitting = ref(false)
  const statusUpdatingId = ref('')
  const list = ref([])
  const total = ref(0)
  const stats = ref(createEmptyStats())

  const query = reactive({
    name: '',
    category: '',
    status: '',
    page: 1,
    pageSize: getDefaultPageSize()
  })

  const hasFilters = computed(() =>
    Boolean(query.name.trim() || query.category || query.status)
  )

  let requestSeq = 0

  async function fetchList() {
    const seq = ++requestSeq
    loading.value = true
    try {
      const result = await getProductList({
        page: query.page,
        pageSize: query.pageSize,
        name: query.name.trim(),
        category: query.category,
        status: query.status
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
      query.name = filters.name ?? ''
      query.category = filters.category ?? ''
      query.status = filters.status ?? ''
    }
    query.page = 1
    fetchList()
  }

  function handleReset() {
    query.name = ''
    query.category = ''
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

  async function saveProduct(payload, id) {
    if (!ensurePermission(id ? 'product:edit' : 'product:create')) return false
    submitting.value = true
    try {
      if (id) {
        await updateProduct(id, payload)
        ElMessage.success('商品信息已更新')
      } else {
        await createProduct(payload)
        ElMessage.success('商品创建成功')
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

  async function toggleProductStatus(row) {
    if (!ensurePermission('product:status')) return
    if (statusUpdatingId.value) return
    const nextStatus =
      row.status === PRODUCT_STATUS.ON_SALE ? PRODUCT_STATUS.OFF_SALE : PRODUCT_STATUS.ON_SALE
    statusUpdatingId.value = row.id
    try {
      await updateProductStatus(row.id, nextStatus)
      ElMessage.success(
        nextStatus === PRODUCT_STATUS.ON_SALE ? '商品已上架' : '商品已下架'
      )
      await fetchList()
    } catch {
      // 错误提示由请求拦截器统一处理
    } finally {
      statusUpdatingId.value = ''
    }
  }

  async function updateStock(row, stock) {
    if (!ensurePermission('product:stock')) return false
    stockSubmitting.value = true
    try {
      await updateProductStock(row.id, stock)
      ElMessage.success('库存已更新')
      await fetchList()
      return true
    } catch {
      return false
    } finally {
      stockSubmitting.value = false
    }
  }

  async function removeProduct(row) {
    if (!ensurePermission('product:delete')) return
    try {
      await ElMessageBox.confirm(
        `确定删除商品「${row.name}」吗？删除后商品资料与库存记录将无法恢复。`,
        '删除商品',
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
      await deleteProductRequest(row.id)
      ElMessage.success('商品已删除')
      if (list.value.length === 1 && query.page > 1) {
        query.page -= 1
      }
      await fetchList()
    } catch {
      // 错误提示由请求拦截器统一处理
    }
  }

  async function restoreProducts() {
    if (!ensurePermission('product:reset')) return false
    try {
      await ElMessageBox.confirm(
        '恢复后将覆盖当前所有新增、编辑、删除及上下架记录，还原为初次进入时的模拟商品数据，是否继续？',
        '恢复初始商品数据',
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
      await resetProductsRequest()
      ElMessage.success('已恢复初始商品数据')
      handleReset()
      return true
    } catch {
      return false
    }
  }

  return {
    loading,
    submitting,
    stockSubmitting,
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
    saveProduct,
    toggleProductStatus,
    updateStock,
    removeProduct,
    restoreProducts
  }
}
