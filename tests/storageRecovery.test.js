import { beforeEach, describe, expect, it, vi } from 'vitest'

const USER_STORAGE_KEY = 'zhiying:user-records'

function createValidUser() {
  return {
    id: 'U20001',
    name: '保留用户',
    account: 'valid_user',
    phone: '13800138888',
    email: 'valid@example.com',
    registeredAt: '2026-01-01T08:00:00.000Z',
    status: 'enabled',
    password: '123456'
  }
}

describe('本地业务数据异常恢复', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('过滤非法用户记录、备份原始数据并保留合法记录', async () => {
    const validUser = createValidUser()
    const raw = JSON.stringify([validUser, { id: 'broken-record' }])
    localStorage.setItem(USER_STORAGE_KEY, raw)

    const { listUserRecords } = await import('@/mock/modules/user')
    const users = listUserRecords()

    expect(users).toHaveLength(1)
    expect(users[0]).toMatchObject({
      id: 'U20001',
      account: 'valid_user'
    })

    const backup = JSON.parse(localStorage.getItem(`${USER_STORAGE_KEY}:corrupt-backup`))
    expect(backup).toMatchObject({
      storageKey: USER_STORAGE_KEY,
      reason: '部分记录校验失败',
      invalidCount: 1,
      payload: raw
    })
  })

  it('JSON 无法解析时备份损坏数据并回退初始用户', async () => {
    const raw = '{"broken":'
    localStorage.setItem(USER_STORAGE_KEY, raw)

    const { listUserRecords } = await import('@/mock/modules/user')
    const users = listUserRecords()

    expect(users.length).toBeGreaterThan(0)
    const backup = JSON.parse(localStorage.getItem(`${USER_STORAGE_KEY}:corrupt-backup`))
    expect(backup.reason).toBe('JSON 解析失败')
    expect(backup.payload).toBe(raw)
  })
})
