import {
  ALL_BUTTON_PERMISSIONS,
  ALL_MENU_PERMISSIONS,
  BUTTON_PERMISSION_GROUPS,
  MENU_PERMISSION_OPTIONS
} from '@/constants/permission'

const CATEGORY_ORDER = ['view', 'create', 'edit', 'delete', 'other']

export const BUTTON_PERMISSION_CATEGORY_LABELS = {
  view: '查看',
  create: '新增',
  edit: '编辑',
  delete: '删除',
  other: '其他操作'
}

function getButtonCategory(permission) {
  if (permission.endsWith(':view')) return 'view'
  if (permission.endsWith(':create')) return 'create'
  if (permission.endsWith(':edit')) return 'edit'
  if (permission.endsWith(':delete')) return 'delete'
  return 'other'
}

const groupMap = new Map(BUTTON_PERMISSION_GROUPS.map((group) => [group.key, group]))

export const PERMISSION_MODULES = MENU_PERMISSION_OPTIONS.map((menu) => {
  const group = groupMap.get(menu.key)
  const buttons = (group?.permissions || []).map((permission) => ({
    ...permission,
    category: getButtonCategory(permission.key)
  }))

  return {
    key: menu.key,
    label: menu.label,
    menuPermission: menu.key,
    buttons,
    categories: CATEGORY_ORDER.map((key) => ({
      key,
      label: BUTTON_PERMISSION_CATEGORY_LABELS[key],
      permissions: buttons.filter((permission) => permission.category === key)
    })).filter((category) => category.permissions.length)
  }
})

export function getModuleKeyByButtonPermission(permission) {
  const group = BUTTON_PERMISSION_GROUPS.find((item) =>
    item.permissions.some((button) => button.key === permission)
  )
  return group?.key || ''
}

export function validateRolePermissions(menuPermissions, buttonPermissions) {
  const menus = Array.isArray(menuPermissions) ? menuPermissions : []
  const buttons = Array.isArray(buttonPermissions) ? buttonPermissions : []

  if (menus.some((item) => typeof item !== 'string' || !ALL_MENU_PERMISSIONS.includes(item))) {
    return { valid: false, message: '菜单权限包含无效权限码' }
  }

  if (buttons.some((item) => typeof item !== 'string' || !ALL_BUTTON_PERMISSIONS.includes(item))) {
    return { valid: false, message: '按钮权限包含无效权限码' }
  }

  if (new Set(menus).size !== menus.length) {
    return { valid: false, message: '菜单权限存在重复项' }
  }

  if (new Set(buttons).size !== buttons.length) {
    return { valid: false, message: '按钮权限存在重复项' }
  }

  const menuSet = new Set(menus)
  const orphan = buttons.find((permission) => {
    const moduleKey = getModuleKeyByButtonPermission(permission)
    return moduleKey && !menuSet.has(moduleKey)
  })
  if (orphan) {
    return { valid: false, message: '按钮权限必须依赖对应菜单权限' }
  }

  return {
    valid: true,
    menuPermissions: ALL_MENU_PERMISSIONS.filter((item) => menuSet.has(item)),
    buttonPermissions: ALL_BUTTON_PERMISSIONS.filter((item) => buttons.includes(item))
  }
}
