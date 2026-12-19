import { LOG_MODULES, LOG_RESULTS } from '@/constants/permission'
import { hasPermission } from '@/utils/permission'
import { readRbacState } from '@/utils/rbacStorage'

const MODULE_VALUES = new Set(Object.values(LOG_MODULES))
const RESULT_VALUES = new Set(Object.values(LOG_RESULTS))

function fail(config, message, status = 400) {
  const error = new Error(message)
  error.config = config
  error.response = { status, data: { message }, config }
  throw error
}

function queryOperationLogs(params = {}, config) {
  if (!hasPermission('permission:log:view')) {
    fail(config, '您没有权限查看操作日志', 403)
  }

  const state = readRbacState()
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = [10, 20, 50].includes(Number(params.pageSize)) ? Number(params.pageSize) : 10
  const operator = String(params.operator || '')
    .trim()
    .toLowerCase()
  const module = MODULE_VALUES.has(params.module) ? params.module : ''
  const result = RESULT_VALUES.has(params.result) ? params.result : ''

  const filtered = state.logs
    .filter((log) => {
      if (operator) {
        const haystack = `${log.operatorName || ''} ${log.operatorAccount || ''}`.toLowerCase()
        if (!haystack.includes(operator)) return false
      }
      if (module && log.module !== module) return false
      if (result && log.result !== result) return false
      return true
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const start = (page - 1) * pageSize
  return {
    list: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize
  }
}

export function handleOperationLogMock({ method, url, params, config }) {
  if (method === 'get' && url === '/operation-logs') {
    return queryOperationLogs(params, config)
  }

  return undefined
}
