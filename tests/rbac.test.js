import { describe, expect, it } from 'vitest'
import { ALL_BUTTON_PERMISSIONS, ALL_MENU_PERMISSIONS } from '@/constants/permission'
import { buildOrdinaryUserSession, getActiveRolesForUser } from '@/utils/rbacSession'
import { getUserButtonPermissions, getUserMenuPermissions } from '@/utils/permission'

function createState() {
  return {
    roles: [
      {
        id: 'R1',
        name: '商品运营',
        status: 'enabled',
        menuPermissions: ['dashboard', 'product'],
        buttonPermissions: ['product:create']
      },
      {
        id: 'R2',
        name: '订单客服',
        status: 'enabled',
        menuPermissions: ['dashboard', 'order'],
        buttonPermissions: ['order:ship']
      },
      {
        id: 'R3',
        name: '已禁用角色',
        status: 'disabled',
        menuPermissions: ['permission'],
        buttonPermissions: ['permission:role:delete']
      }
    ],
    userRoles: {
      U1: ['R1', 'R2', 'R3']
    }
  }
}

describe('RBAC 权限规则', () => {
  it('多角色权限取启用角色的并集，并忽略禁用角色', () => {
    const state = createState()
    const user = { id: 'U1', name: '测试用户', username: 'tester' }
    const activeRoles = getActiveRolesForUser(user, state)

    expect(activeRoles.map((role) => role.id)).toEqual(['R1', 'R2'])
    expect(getUserMenuPermissions(user, state)).toEqual(['dashboard', 'product', 'order'])
    expect(getUserButtonPermissions(user, state)).toEqual(['product:create', 'order:ship'])
  })

  it('超级管理员始终拥有全部菜单和按钮权限', () => {
    const user = {
      id: 'U10000',
      username: 'admin',
      isSuperAdmin: true
    }

    expect(getUserMenuPermissions(user, createState())).toEqual(ALL_MENU_PERMISSIONS)
    expect(getUserButtonPermissions(user, createState())).toEqual(ALL_BUTTON_PERMISSIONS)
  })

  it('没有任何菜单权限的普通角色不能建立登录会话', () => {
    const state = {
      roles: [
        {
          id: 'R4',
          name: '空角色',
          status: 'enabled',
          menuPermissions: [],
          buttonPermissions: []
        }
      ],
      userRoles: {
        U2: ['R4']
      }
    }
    const result = buildOrdinaryUserSession(
      {
        id: 'U2',
        name: '空权限用户',
        account: 'empty',
        status: 'enabled'
      },
      state
    )

    expect(result.ok).toBe(false)
    expect(result.status).toBe(403)
    expect(result.message).toContain('未配置任何菜单权限')
  })
})
