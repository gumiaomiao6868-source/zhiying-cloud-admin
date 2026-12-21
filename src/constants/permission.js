export const MENU_PERMISSION_KEYS = {
  DASHBOARD: 'dashboard',
  USER: 'user',
  PRODUCT: 'product',
  ORDER: 'order',
  PERMISSION: 'permission',
  SYSTEM: 'system'
}

export const MENU_PERMISSION_OPTIONS = [
  { key: MENU_PERMISSION_KEYS.DASHBOARD, label: '数据统计', path: '/dashboard' },
  { key: MENU_PERMISSION_KEYS.USER, label: '用户管理', path: '/user' },
  { key: MENU_PERMISSION_KEYS.PRODUCT, label: '商品管理', path: '/product' },
  { key: MENU_PERMISSION_KEYS.ORDER, label: '订单管理', path: '/order' },
  { key: MENU_PERMISSION_KEYS.PERMISSION, label: '权限管理', path: '/permission' },
  { key: MENU_PERMISSION_KEYS.SYSTEM, label: '系统设置', path: '/system' }
]

export const BUTTON_PERMISSION_GROUPS = [
  {
    key: MENU_PERMISSION_KEYS.USER,
    label: '用户管理',
    permissions: [
      { key: 'user:view', label: '查看用户详情' },
      { key: 'user:create', label: '新增用户' },
      { key: 'user:edit', label: '编辑用户' },
      { key: 'user:delete', label: '删除用户' },
      { key: 'user:reset', label: '恢复用户初始数据' }
    ]
  },
  {
    key: MENU_PERMISSION_KEYS.PRODUCT,
    label: '商品管理',
    permissions: [
      { key: 'product:view', label: '查看商品详情' },
      { key: 'product:create', label: '新增商品' },
      { key: 'product:edit', label: '编辑商品' },
      { key: 'product:delete', label: '删除商品' },
      { key: 'product:status', label: '商品上下架' },
      { key: 'product:stock', label: '调整库存' },
      { key: 'product:reset', label: '恢复商品初始数据' }
    ]
  },
  {
    key: MENU_PERMISSION_KEYS.ORDER,
    label: '订单管理',
    permissions: [
      { key: 'order:view', label: '查看订单详情' },
      { key: 'order:pay', label: '确认收款' },
      { key: 'order:ship', label: '订单发货' },
      { key: 'order:complete', label: '确认完成' },
      { key: 'order:cancel', label: '取消订单' },
      { key: 'order:refund', label: '退款处理' },
      { key: 'order:reset', label: '恢复订单初始数据' }
    ]
  },
  {
    key: MENU_PERMISSION_KEYS.PERMISSION,
    label: '权限管理',
    permissions: [
      { key: 'permission:role:create', label: '新增角色' },
      { key: 'permission:role:edit', label: '编辑角色' },
      { key: 'permission:role:delete', label: '删除角色' },
      { key: 'permission:role:status', label: '启用或禁用角色' },
      { key: 'permission:role:grant', label: '配置角色权限' },
      { key: 'permission:user-role:assign', label: '分配用户角色' },
      { key: 'permission:log:view', label: '查看操作日志' }
    ]
  }
]

export const ALL_MENU_PERMISSIONS = MENU_PERMISSION_OPTIONS.map((item) => item.key)

export const ALL_BUTTON_PERMISSIONS = BUTTON_PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((item) => item.key)
)

export function getButtonPermissionsByGroups(groupKeys = []) {
  const keys = new Set(Array.isArray(groupKeys) ? groupKeys : [groupKeys])
  return BUTTON_PERMISSION_GROUPS.filter((group) => keys.has(group.key)).flatMap((group) =>
    group.permissions.map((item) => item.key)
  )
}

export const ROLE_STATUS = {
  ENABLED: 'enabled',
  DISABLED: 'disabled'
}

export const ROLE_STATUS_OPTIONS = [
  { label: '启用', value: ROLE_STATUS.ENABLED, tagType: 'success' },
  { label: '禁用', value: ROLE_STATUS.DISABLED, tagType: 'info' }
]

export const SUPER_ADMIN_ROLE_ID = 'R1001'
export const SUPER_ADMIN_ROLE_CODE = 'super_admin'

export const DEFAULT_DEPARTMENT = '数据运营中心'

export const ROLE_DEPARTMENT_MAP = {
  R1001: '数据运营中心',
  R1002: '数据运营中心',
  R1003: '商品运营部',
  R1004: '客户服务部',
  R1005: '数据分析部'
}

export const SYSTEM_OPERATOR = {
  id: 'system',
  name: '系统'
}

export const LOG_ACTIONS = {
  SYSTEM_INIT: 'system:init',
  SYSTEM_REPAIR: 'system:repair',
  AUTH_LOGIN: 'auth:login',
  AUTH_LOGIN_FAILED: 'auth:login-failed',
  AUTH_LOGOUT: 'auth:logout',
  ROLE_CREATE: 'role:create',
  ROLE_UPDATE: 'role:update',
  ROLE_DELETE: 'role:delete',
  ROLE_STATUS: 'role:status',
  ROLE_GRANT: 'role:grant',
  USER_ROLE_ASSIGN: 'user-role:assign',
  USER_ROLE_REMOVE: 'user-role:remove',
  USER_ROLE_CLEAR: 'user-role:clear',
  ORDER_PAY: 'order:pay',
  ORDER_SHIP: 'order:ship',
  ORDER_COMPLETE: 'order:complete',
  ORDER_CANCEL: 'order:cancel',
  ORDER_REFUND: 'order:refund',
  ORDER_RESET: 'order:reset',
  PRODUCT_CREATE: 'product:create',
  PRODUCT_UPDATE: 'product:update',
  PRODUCT_DELETE: 'product:delete',
  PRODUCT_STATUS: 'product:status',
  PRODUCT_STOCK: 'product:stock',
  PRODUCT_RESET: 'product:reset',
  SETTINGS_SAVE: 'settings:save',
  SETTINGS_RESET: 'settings:reset'
}

export const LOG_ACTION_LABELS = {
  [LOG_ACTIONS.SYSTEM_INIT]: '初始化权限数据',
  [LOG_ACTIONS.SYSTEM_REPAIR]: '修复权限数据',
  [LOG_ACTIONS.AUTH_LOGIN]: '登录成功',
  [LOG_ACTIONS.AUTH_LOGIN_FAILED]: '登录失败',
  [LOG_ACTIONS.AUTH_LOGOUT]: '退出登录',
  [LOG_ACTIONS.ROLE_CREATE]: '新增角色',
  [LOG_ACTIONS.ROLE_UPDATE]: '编辑角色',
  [LOG_ACTIONS.ROLE_DELETE]: '删除角色',
  [LOG_ACTIONS.ROLE_STATUS]: '切换角色状态',
  [LOG_ACTIONS.ROLE_GRANT]: '配置角色权限',
  [LOG_ACTIONS.USER_ROLE_ASSIGN]: '分配用户角色',
  [LOG_ACTIONS.USER_ROLE_REMOVE]: '移除用户角色',
  [LOG_ACTIONS.USER_ROLE_CLEAR]: '解除全部角色',
  [LOG_ACTIONS.ORDER_PAY]: '确认收款',
  [LOG_ACTIONS.ORDER_SHIP]: '订单发货',
  [LOG_ACTIONS.ORDER_COMPLETE]: '确认订单完成',
  [LOG_ACTIONS.ORDER_CANCEL]: '取消订单',
  [LOG_ACTIONS.ORDER_REFUND]: '退款处理',
  [LOG_ACTIONS.ORDER_RESET]: '恢复初始订单',
  [LOG_ACTIONS.PRODUCT_CREATE]: '新增商品',
  [LOG_ACTIONS.PRODUCT_UPDATE]: '编辑商品',
  [LOG_ACTIONS.PRODUCT_DELETE]: '删除商品',
  [LOG_ACTIONS.PRODUCT_STATUS]: '切换商品状态',
  [LOG_ACTIONS.PRODUCT_STOCK]: '调整商品库存',
  [LOG_ACTIONS.PRODUCT_RESET]: '恢复初始商品',
  [LOG_ACTIONS.SETTINGS_SAVE]: '保存系统设置',
  [LOG_ACTIONS.SETTINGS_RESET]: '恢复默认设置'
}

export const LOG_MODULES = {
  AUTH: 'auth',
  ROLE: 'role',
  USER_ROLE: 'user-role',
  ORDER: 'order',
  PRODUCT: 'product',
  SETTINGS: 'settings',
  SYSTEM: 'system'
}

export const LOG_MODULE_OPTIONS = [
  { label: '登录认证', value: LOG_MODULES.AUTH },
  { label: '角色管理', value: LOG_MODULES.ROLE },
  { label: '用户角色', value: LOG_MODULES.USER_ROLE },
  { label: '订单管理', value: LOG_MODULES.ORDER },
  { label: '商品管理', value: LOG_MODULES.PRODUCT },
  { label: '系统设置', value: LOG_MODULES.SETTINGS },
  { label: '系统维护', value: LOG_MODULES.SYSTEM }
]

export const LOG_MODULE_LABELS = Object.fromEntries(
  LOG_MODULE_OPTIONS.map((item) => [item.value, item.label])
)

export const LOG_RESULTS = {
  SUCCESS: 'success',
  FAILED: 'failed'
}

export const LOG_RESULT_OPTIONS = [
  { label: '成功', value: LOG_RESULTS.SUCCESS, tagType: 'success' },
  { label: '失败', value: LOG_RESULTS.FAILED, tagType: 'danger' }
]

const SEED_CREATED_AT = '2026-01-05T09:00:00.000Z'

export const DEFAULT_ROLE_SEEDS = [
  {
    id: SUPER_ADMIN_ROLE_ID,
    code: SUPER_ADMIN_ROLE_CODE,
    name: '超级管理员',
    description: '系统内置保护角色，始终拥有全部菜单和操作权限',
    builtIn: true,
    status: ROLE_STATUS.ENABLED,
    tagType: 'danger',
    menuPermissions: [...ALL_MENU_PERMISSIONS],
    buttonPermissions: [...ALL_BUTTON_PERMISSIONS],
    createdAt: SEED_CREATED_AT,
    updatedAt: SEED_CREATED_AT
  },
  {
    id: 'R1002',
    code: 'operations_admin',
    name: '运营管理员',
    description: '负责用户、商品和订单的日常运营与数据查看',
    builtIn: false,
    status: ROLE_STATUS.ENABLED,
    tagType: 'primary',
    menuPermissions: ['dashboard', 'user', 'product', 'order'],
    buttonPermissions: getButtonPermissionsByGroups(['user', 'product', 'order']),
    createdAt: SEED_CREATED_AT,
    updatedAt: SEED_CREATED_AT
  },
  {
    id: 'R1003',
    code: 'product_operator',
    name: '商品运营',
    description: '负责商品资料维护、上下架与库存调整',
    builtIn: false,
    status: ROLE_STATUS.ENABLED,
    tagType: 'success',
    menuPermissions: ['dashboard', 'product'],
    buttonPermissions: [
      'product:view',
      'product:create',
      'product:edit',
      'product:status',
      'product:stock'
    ],
    createdAt: SEED_CREATED_AT,
    updatedAt: SEED_CREATED_AT
  },
  {
    id: 'R1004',
    code: 'order_service',
    name: '订单客服',
    description: '负责订单跟进、发货、完成与取消处理',
    builtIn: false,
    status: ROLE_STATUS.ENABLED,
    tagType: 'warning',
    menuPermissions: ['dashboard', 'order'],
    buttonPermissions: ['order:view', 'order:ship', 'order:complete', 'order:cancel'],
    createdAt: SEED_CREATED_AT,
    updatedAt: SEED_CREATED_AT
  },
  {
    id: 'R1005',
    code: 'data_viewer',
    name: '数据观察员',
    description: '仅可查看数据统计，不具备业务写操作权限',
    builtIn: false,
    status: ROLE_STATUS.ENABLED,
    tagType: 'info',
    menuPermissions: ['dashboard'],
    buttonPermissions: [],
    createdAt: SEED_CREATED_AT,
    updatedAt: SEED_CREATED_AT
  }
]

export const DEMO_USER_ROLE_ASSIGNMENTS = {
  U10001: ['R1002'],
  U10004: ['R1003'],
  U10007: ['R1004'],
  U10009: ['R1003', 'R1004'],
  U10011: ['R1005']
}
