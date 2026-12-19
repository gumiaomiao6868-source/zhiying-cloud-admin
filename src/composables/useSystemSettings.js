import { computed, readonly, ref } from 'vue'
import { getSystemSettings, resetSystemSettings, saveSystemSettings } from '@/utils/systemSettings'

const currentSettings = ref(getSystemSettings())

function applySettings(settings) {
  currentSettings.value = { ...settings }
}

function refreshSettings() {
  applySettings(getSystemSettings())
  return currentSettings.value
}

function saveSettings(settings) {
  const result = saveSystemSettings(settings)
  if (result.success) applySettings(result.settings)
  return result
}

function restoreDefaults() {
  const result = resetSystemSettings()
  if (result.success) applySettings(result.settings)
  return result
}

const systemName = computed(() => currentSettings.value.systemName)
const systemDescription = computed(() => currentSettings.value.systemDescription)
const defaultPageSize = computed(() => currentSettings.value.defaultPageSize)
const defaultStatisticsRange = computed(() => currentSettings.value.defaultStatisticsRange)

export function useSystemSettings() {
  return {
    settings: readonly(currentSettings),
    systemName,
    systemDescription,
    defaultPageSize,
    defaultStatisticsRange,
    refreshSettings,
    saveSettings,
    restoreDefaults
  }
}
