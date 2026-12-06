import { MENU_PERMISSION_KEYS } from '@/constants/permission'

export const menuRoutes = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/dashboard/index.vue'),
    meta: {
      title: '数据统计',
      icon: 'DataLine',
      affix: true,
      permission: MENU_PERMISSION_KEYS.DASHBOARD
    }
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/user/index.vue'),
    meta: {
      title: '用户管理',
      icon: 'User',
      permission: MENU_PERMISSION_KEYS.USER
    }
  },
  {
    path: '/product',
    name: 'Product',
    component: () => import('@/views/product/index.vue'),
    meta: {
      title: '商品管理',
      icon: 'Goods',
      permission: MENU_PERMISSION_KEYS.PRODUCT
    }
  },
  {
    path: '/order',
    name: 'Order',
    component: () => import('@/views/order/index.vue'),
    meta: {
      title: '订单管理',
      icon: 'Tickets',
      permission: MENU_PERMISSION_KEYS.ORDER
    }
  },
  {
    path: '/permission',
    name: 'Permission',
    component: () => import('@/views/permission/index.vue'),
    meta: {
      title: '权限管理',
      icon: 'Lock',
      permission: MENU_PERMISSION_KEYS.PERMISSION
    }
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('@/views/system/index.vue'),
    meta: {
      title: '系统设置',
      icon: 'Setting',
      permission: MENU_PERMISSION_KEYS.SYSTEM
    }
  }
]
