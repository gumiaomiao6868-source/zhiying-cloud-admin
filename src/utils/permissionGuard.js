import { ElMessage } from 'element-plus'
import { hasPermission } from './permission.js'

export function ensurePermission(permission, message = '您没有权限执行该操作') {
  if (hasPermission(permission)) return true
  ElMessage.error(message)
  return false
}
