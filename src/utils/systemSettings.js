export const SYSTEM_SETTINGS_KEY = 'zhiying:system-settings'

export const PAGE_SIZE_OPTIONS = [10, 20, 50]

export const STATISTICS_RANGE_OPTIONS = [
  { label: '近 7 天', value: 'week' },
  { label: '近 30 天', value: 'month' }
]

const STATISTICS_RANGE_VALUES = STATISTICS_RANGE_OPTIONS.map((item) => item.value)

export const DEFAULT_SYSTEM_SETTINGS = Object.freeze({
  systemName: '智营云',
  systemDescription: '企业数据运营管理平台',
  defaultPageSize: 10,
  defaultStatisticsRange: 'week'
})

const SAVE_ERROR_MESSAGE = '系统设置保存失败，请稍后重试'

function createDefaultSettings() {
  return { ...DEFAULT_SYSTEM_SETTINGS }
}

function normalizeName(value) {
  const name = String(value ?? '').trim()
  return name.length >= 2 && name.length <= 30 ? name : DEFAULT_SYSTEM_SETTINGS.systemName
}

function normalizeDescription(value) {
  if (typeof value !== 'string') return DEFAULT_SYSTEM_SETTINGS.systemDescription
  const description = value.trim()
  return description.length >= 2 && description.length <= 200
    ? description
    : DEFAULT_SYSTEM_SETTINGS.systemDescription
}

function normalizeSettings(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const pageSize = Number(source.defaultPageSize)
  return {
    systemName: normalizeName(source.systemName),
    systemDescription: normalizeDescription(source.systemDescription),
    defaultPageSize: PAGE_SIZE_OPTIONS.includes(pageSize)
      ? pageSize
      : DEFAULT_SYSTEM_SETTINGS.defaultPageSize,
    defaultStatisticsRange: STATISTICS_RANGE_VALUES.includes(source.defaultStatisticsRange)
      ? source.defaultStatisticsRange
      : DEFAULT_SYSTEM_SETTINGS.defaultStatisticsRange
  }
}

function validateSettings(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, message: '系统设置数据格式不正确' }
  }

  const systemName = String(input.systemName ?? '').trim()
  if (systemName.length < 2 || systemName.length > 30) {
    return { valid: false, message: '系统名称长度应为 2-30 个字符' }
  }

  const systemDescription = String(input.systemDescription ?? '').trim()
  if (systemDescription.length < 2 || systemDescription.length > 200) {
    return { valid: false, message: '系统简介长度应为 2-200 个字符' }
  }

  const defaultPageSize = Number(input.defaultPageSize)
  if (!PAGE_SIZE_OPTIONS.includes(defaultPageSize)) {
    return { valid: false, message: '默认分页条数不正确' }
  }

  if (!STATISTICS_RANGE_VALUES.includes(input.defaultStatisticsRange)) {
    return { valid: false, message: '默认统计时间范围不正确' }
  }

  return {
    valid: true,
    settings: {
      systemName,
      systemDescription,
      defaultPageSize,
      defaultStatisticsRange: input.defaultStatisticsRange
    }
  }
}

export function getSystemSettings() {
  try {
    const raw = window.localStorage.getItem(SYSTEM_SETTINGS_KEY)
    if (!raw) return createDefaultSettings()
    return normalizeSettings(JSON.parse(raw))
  } catch {
    console.warn(`[${SYSTEM_SETTINGS_KEY}] 系统设置读取失败，已回退默认配置。`)
    return createDefaultSettings()
  }
}

export function saveSystemSettings(settings) {
  const validation = validateSettings(settings)
  if (!validation.valid) {
    return {
      success: false,
      settings: getSystemSettings(),
      message: validation.message
    }
  }

  try {
    window.localStorage.setItem(SYSTEM_SETTINGS_KEY, JSON.stringify(validation.settings))
    return {
      success: true,
      settings: validation.settings,
      message: ''
    }
  } catch {
    return {
      success: false,
      settings: getSystemSettings(),
      message: SAVE_ERROR_MESSAGE
    }
  }
}

export function resetSystemSettings() {
  const settings = createDefaultSettings()
  try {
    window.localStorage.setItem(SYSTEM_SETTINGS_KEY, JSON.stringify(settings))
    return { success: true, settings, message: '' }
  } catch {
    return {
      success: false,
      settings: getSystemSettings(),
      message: SAVE_ERROR_MESSAGE
    }
  }
}

export function getDefaultPageSize() {
  return getSystemSettings().defaultPageSize
}

export function getDefaultStatisticsRange() {
  return getSystemSettings().defaultStatisticsRange
}

export function areSystemSettingsEqual(left, right) {
  if (!left || !right) return false
  return (
    String(left.systemName ?? '').trim() === String(right.systemName ?? '').trim() &&
    String(left.systemDescription ?? '').trim() === String(right.systemDescription ?? '').trim() &&
    Number(left.defaultPageSize) === Number(right.defaultPageSize) &&
    left.defaultStatisticsRange === right.defaultStatisticsRange
  )
}
