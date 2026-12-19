import { hasPermission } from '@/utils/permission'

const WRITE_PERMISSION_RULES = [
  { method: 'post', pattern: /^\/users$/, permission: 'user:create' },
  { method: 'put', pattern: /^\/users\/[\w-]+$/, permission: 'user:edit' },
  { method: 'patch', pattern: /^\/users\/[\w-]+$/, permission: 'user:edit' },
  { method: 'delete', pattern: /^\/users\/[\w-]+$/, permission: 'user:delete' },
  { method: 'post', pattern: /^\/users\/reset$/, permission: 'user:reset' },
  { method: 'post', pattern: /^\/products$/, permission: 'product:create' },
  { method: 'put', pattern: /^\/products\/[\w-]+\/status$/, permission: 'product:status' },
  { method: 'patch', pattern: /^\/products\/[\w-]+\/status$/, permission: 'product:status' },
  { method: 'put', pattern: /^\/products\/[\w-]+\/stock$/, permission: 'product:stock' },
  { method: 'patch', pattern: /^\/products\/[\w-]+\/stock$/, permission: 'product:stock' },
  { method: 'put', pattern: /^\/products\/[\w-]+$/, permission: 'product:edit' },
  { method: 'patch', pattern: /^\/products\/[\w-]+$/, permission: 'product:edit' },
  { method: 'delete', pattern: /^\/products\/[\w-]+$/, permission: 'product:delete' },
  { method: 'post', pattern: /^\/products\/reset$/, permission: 'product:reset' },
  { method: 'put', pattern: /^\/orders\/[\w-]+\/pay$/, permission: 'order:pay' },
  { method: 'patch', pattern: /^\/orders\/[\w-]+\/pay$/, permission: 'order:pay' },
  { method: 'put', pattern: /^\/orders\/[\w-]+\/ship$/, permission: 'order:ship' },
  { method: 'patch', pattern: /^\/orders\/[\w-]+\/ship$/, permission: 'order:ship' },
  { method: 'put', pattern: /^\/orders\/[\w-]+\/complete$/, permission: 'order:complete' },
  { method: 'patch', pattern: /^\/orders\/[\w-]+\/complete$/, permission: 'order:complete' },
  { method: 'put', pattern: /^\/orders\/[\w-]+\/cancel$/, permission: 'order:cancel' },
  { method: 'patch', pattern: /^\/orders\/[\w-]+\/cancel$/, permission: 'order:cancel' },
  { method: 'put', pattern: /^\/orders\/[\w-]+\/refund$/, permission: 'order:refund' },
  { method: 'patch', pattern: /^\/orders\/[\w-]+\/refund$/, permission: 'order:refund' },
  { method: 'post', pattern: /^\/orders\/reset$/, permission: 'order:reset' },
  { method: 'get', pattern: /^\/roles$/, permission: 'permission' },
  { method: 'post', pattern: /^\/roles$/, permission: 'permission:role:create' },
  { method: 'put', pattern: /^\/roles\/[\w-]+\/permissions$/, permission: 'permission:role:grant' },
  {
    method: 'patch',
    pattern: /^\/roles\/[\w-]+\/permissions$/,
    permission: 'permission:role:grant'
  },
  { method: 'put', pattern: /^\/roles\/[\w-]+\/status$/, permission: 'permission:role:status' },
  { method: 'patch', pattern: /^\/roles\/[\w-]+\/status$/, permission: 'permission:role:status' },
  { method: 'put', pattern: /^\/roles\/[\w-]+$/, permission: 'permission:role:edit' },
  { method: 'patch', pattern: /^\/roles\/[\w-]+$/, permission: 'permission:role:edit' },
  { method: 'delete', pattern: /^\/roles\/[\w-]+$/, permission: 'permission:role:delete' },
  { method: 'get', pattern: /^\/user-roles(?:\/.*)?$/, permission: 'permission' },
  { method: 'get', pattern: /^\/operation-logs$/, permission: 'permission:log:view' },
  { method: 'put', pattern: /^\/user-roles\/[\w-]+$/, permission: 'permission:user-role:assign' },
  { method: 'patch', pattern: /^\/user-roles\/[\w-]+$/, permission: 'permission:user-role:assign' },
  {
    method: 'delete',
    pattern: /^\/user-roles\/[\w-]+\/roles(?:\/[\w-]+)?$/,
    permission: 'permission:user-role:assign'
  }
]

export function assertMockPermission(config, method, url) {
  const rule = WRITE_PERMISSION_RULES.find(
    (item) => item.method === method && item.pattern.test(url)
  )
  if (!rule || hasPermission(rule.permission)) return

  const message = '您没有权限执行该操作'
  const error = new Error(message)
  error.config = config
  error.response = { status: 403, data: { message }, config }
  throw error
}
