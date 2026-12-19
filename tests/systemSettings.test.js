import { beforeEach, describe, expect, it, vi } from 'vitest'

const VALID_SETTINGS = {
  systemName: '云象运营中台',
  systemDescription: '面向零售团队的数据运营管理平台',
  defaultPageSize: 20,
  defaultStatisticsRange: 'month'
}

describe('系统设置持久化与响应式联动', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('保存时规范化输入并持久化全部配置', async () => {
    const { getSystemSettings, saveSystemSettings } = await import('@/utils/systemSettings')
    const result = saveSystemSettings({
      systemName: '  云象运营中台  ',
      systemDescription: '  面向零售团队的数据运营管理平台  ',
      defaultPageSize: '20',
      defaultStatisticsRange: 'month'
    })

    expect(result).toMatchObject({
      success: true,
      settings: VALID_SETTINGS
    })
    expect(getSystemSettings()).toEqual(VALID_SETTINGS)
  })

  it('校验失败的配置不会覆盖已经保存的合法设置', async () => {
    const { getSystemSettings, saveSystemSettings } = await import('@/utils/systemSettings')
    saveSystemSettings(VALID_SETTINGS)

    const result = saveSystemSettings({
      ...VALID_SETTINGS,
      systemName: 'A'
    })

    expect(result.success).toBe(false)
    expect(result.message).toContain('系统名称')
    expect(getSystemSettings()).toEqual(VALID_SETTINGS)
  })

  it('恢复默认会重置名称、简介、分页和统计范围', async () => {
    const { DEFAULT_SYSTEM_SETTINGS, getSystemSettings, resetSystemSettings, saveSystemSettings } =
      await import('@/utils/systemSettings')
    saveSystemSettings(VALID_SETTINGS)

    const result = resetSystemSettings()

    expect(result.success).toBe(true)
    expect(result.settings).toEqual(DEFAULT_SYSTEM_SETTINGS)
    expect(getSystemSettings()).toEqual(DEFAULT_SYSTEM_SETTINGS)
  })

  it('共享 composable 在保存和恢复默认后立即更新全局值', async () => {
    const { useSystemSettings } = await import('@/composables/useSystemSettings')
    const settingsApi = useSystemSettings()

    const saveResult = settingsApi.saveSettings(VALID_SETTINGS)
    expect(saveResult.success).toBe(true)
    expect(settingsApi.systemName.value).toBe(VALID_SETTINGS.systemName)
    expect(settingsApi.systemDescription.value).toBe(VALID_SETTINGS.systemDescription)
    expect(settingsApi.defaultPageSize.value).toBe(20)
    expect(settingsApi.defaultStatisticsRange.value).toBe('month')

    settingsApi.restoreDefaults()
    expect(settingsApi.systemName.value).toBe('智营云')
    expect(settingsApi.defaultPageSize.value).toBe(10)
    expect(settingsApi.defaultStatisticsRange.value).toBe('week')
  })

  it('比较配置时忽略名称和简介首尾空白', async () => {
    const { areSystemSettingsEqual } = await import('@/utils/systemSettings')

    expect(
      areSystemSettingsEqual(
        { ...VALID_SETTINGS, systemName: ' 云象运营中台 ', systemDescription: '简介 ' },
        { ...VALID_SETTINGS, systemDescription: '简介' }
      )
    ).toBe(true)
    expect(
      areSystemSettingsEqual(VALID_SETTINGS, {
        ...VALID_SETTINGS,
        defaultPageSize: 50
      })
    ).toBe(false)
  })
})
