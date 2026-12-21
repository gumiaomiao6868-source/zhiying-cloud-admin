<template>
  <div class="page-container system-page">
    <PageHeader title="系统设置" subtitle="统一管理平台品牌信息与默认使用体验">
      <template #actions>
        <span class="change-state" :class="{ 'is-dirty': isDirty }">
          <i></i>
          <span>{{ isDirty ? '有未保存修改' : '当前配置已保存' }}</span>
        </span>
        <el-button
          plain
          :loading="resetting"
          :disabled="saving"
          class="reset-button"
          @click="handleReset"
        >
          <el-icon><RefreshLeft /></el-icon>
          <span>恢复默认</span>
        </el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!isDirty || resetting"
          @click="handleSave"
        >
          <el-icon><Check /></el-icon>
          <span>保存并应用</span>
        </el-button>
      </template>
    </PageHeader>

    <section class="config-strip card-panel" aria-label="当前生效配置">
      <div class="config-strip__item">
        <span class="config-strip__icon config-strip__icon--blue">
          <el-icon><OfficeBuilding /></el-icon>
        </span>
        <div>
          <small>当前系统名称</small>
          <strong>{{ savedSettings.systemName }}</strong>
        </div>
      </div>
      <div class="config-strip__item">
        <span class="config-strip__icon config-strip__icon--green">
          <el-icon><Grid /></el-icon>
        </span>
        <div>
          <small>默认分页条数</small>
          <strong>{{ savedPageSizeLabel }}</strong>
        </div>
      </div>
      <div class="config-strip__item">
        <span class="config-strip__icon config-strip__icon--purple">
          <el-icon><DataLine /></el-icon>
        </span>
        <div>
          <small>默认统计范围</small>
          <strong>{{ savedStatisticsRangeLabel }}</strong>
        </div>
      </div>
      <div class="config-strip__status">
        <span class="status-dot"></span>
        <span>配置保存在当前浏览器</span>
      </div>
    </section>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="system-settings-form"
      @submit.prevent
    >
      <div class="settings-layout">
        <div class="settings-main">
          <el-card shadow="never" class="settings-card">
            <template #header>
              <div class="settings-card__head">
                <span class="section-icon">
                  <el-icon><Setting /></el-icon>
                </span>
                <div>
                  <h3>品牌与基础信息</h3>
                  <p>保存后会同步到 Sidebar、登录页以及浏览器标题。</p>
                </div>
                <span class="section-badge">全局品牌</span>
              </div>
            </template>

            <el-form-item label="系统名称" prop="systemName">
              <el-input
                v-model="form.systemName"
                maxlength="30"
                show-word-limit
                placeholder="请输入 2-30 个字符的系统名称"
                clearable
              >
                <template #prefix>
                  <el-icon><OfficeBuilding /></el-icon>
                </template>
              </el-input>
              <p class="field-hint">建议使用简短、易识别的产品名称，最多 30 个字符。</p>
            </el-form-item>

            <el-form-item label="系统简介" prop="systemDescription">
              <el-input
                v-model="form.systemDescription"
                type="textarea"
                :rows="4"
                maxlength="200"
                show-word-limit
                resize="none"
                placeholder="用一句话说明平台定位，例如：企业数据运营管理平台"
              />
              <p class="field-hint">该简介会用于登录页品牌说明和默认浏览器标题。</p>
            </el-form-item>
          </el-card>

          <el-card shadow="never" class="settings-card">
            <template #header>
              <div class="settings-card__head">
                <span class="section-icon section-icon--orange">
                  <el-icon><DataLine /></el-icon>
                </span>
                <div>
                  <h3>默认偏好</h3>
                  <p>为新进入的业务列表和统计看板设置统一初始值。</p>
                </div>
                <span class="section-badge section-badge--orange">使用体验</span>
              </div>
            </template>

            <div class="preference-block">
              <div class="preference-block__head">
                <div>
                  <strong>默认分页条数</strong>
                  <p>覆盖用户、商品、订单、角色、用户角色和操作日志 6 个列表。</p>
                </div>
                <span class="current-value">{{ form.defaultPageSize }} 条/页</span>
              </div>

              <el-form-item prop="defaultPageSize" class="option-form-item">
                <div
                  class="option-grid option-grid--three"
                  role="radiogroup"
                  aria-label="默认分页条数"
                >
                  <button
                    v-for="size in PAGE_SIZE_OPTIONS"
                    :key="size"
                    type="button"
                    class="option-card"
                    :class="{ 'is-selected': form.defaultPageSize === size }"
                    role="radio"
                    :aria-checked="form.defaultPageSize === size"
                    @click="form.defaultPageSize = size"
                  >
                    <span class="option-radio"><i></i></span>
                    <span class="option-card__body">
                      <strong>{{ size }}<small>条 / 页</small></strong>
                      <em>{{ PAGE_SIZE_META[size].title }}</em>
                      <span>{{ PAGE_SIZE_META[size].desc }}</span>
                    </span>
                  </button>
                </div>
              </el-form-item>
            </div>

            <div class="preference-divider"></div>

            <div class="preference-block">
              <div class="preference-block__head">
                <div>
                  <strong>默认统计时间范围</strong>
                  <p>决定销售趋势图首次打开时展示的时间窗口，进入看板后仍可手动切换。</p>
                </div>
                <span class="current-value">{{ activeStatisticsRangeLabel }}</span>
              </div>

              <el-form-item prop="defaultStatisticsRange" class="option-form-item">
                <div
                  class="option-grid option-grid--two"
                  role="radiogroup"
                  aria-label="默认统计时间范围"
                >
                  <button
                    v-for="item in STATISTICS_RANGE_OPTIONS"
                    :key="item.value"
                    type="button"
                    class="option-card option-card--range"
                    :class="{ 'is-selected': form.defaultStatisticsRange === item.value }"
                    role="radio"
                    :aria-checked="form.defaultStatisticsRange === item.value"
                    @click="form.defaultStatisticsRange = item.value"
                  >
                    <span class="option-radio"><i></i></span>
                    <span class="option-card__body">
                      <strong>{{ item.label }}</strong>
                      <span>{{ RANGE_META[item.value].desc }}</span>
                    </span>
                    <el-icon class="range-icon">
                      <component :is="item.value === 'week' ? 'Timer' : 'DataLine'" />
                    </el-icon>
                  </button>
                </div>
              </el-form-item>
            </div>
          </el-card>
        </div>

        <aside class="settings-aside">
          <section class="preview-card card-panel">
            <div class="aside-card__head">
              <div>
                <h3>实时预览</h3>
                <p>预览正在编辑但尚未保存的配置</p>
              </div>
              <span class="preview-tag" :class="{ 'is-dirty': isDirty }">
                {{ isDirty ? '待保存' : '已同步' }}
              </span>
            </div>

            <div class="preview-group">
              <span class="preview-label">浏览器标题</span>
              <div class="browser-preview">
                <div class="browser-preview__bar">
                  <span class="browser-dots"><i></i><i></i><i></i></span>
                  <span class="browser-preview__title">{{ previewBrowserTitle }}</span>
                </div>
                <div class="browser-preview__body">
                  <strong>{{ previewName }}</strong>
                  <span>{{ previewDescription }}</span>
                </div>
              </div>
            </div>

            <div class="preview-group">
              <span class="preview-label">Sidebar 品牌</span>
              <div class="sidebar-preview">
                <span class="sidebar-preview__logo">
                  <img :src="logoUrl" :alt="previewName" />
                </span>
                <span class="sidebar-preview__text">
                  <strong>{{ previewName }}</strong>
                  <small>{{ previewDescription }}</small>
                </span>
              </div>
            </div>

            <div class="preview-group">
              <span class="preview-label">登录页标题</span>
              <div class="login-preview">
                <span class="login-preview__logo">
                  <img :src="logoUrl" :alt="previewName" />
                </span>
                <div>
                  <strong>登录{{ previewName }}</strong>
                  <span>使用企业账号登录{{ previewDescription }}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="impact-card card-panel">
            <div class="aside-card__head">
              <div>
                <h3>生效范围</h3>
                <p>保存前了解配置会影响哪些页面</p>
              </div>
            </div>

            <ul class="impact-list">
              <li>
                <span class="impact-icon impact-icon--green"
                  ><el-icon><CircleCheck /></el-icon
                ></span>
                <div>
                  <strong>全局品牌</strong>
                  <p>Sidebar、登录页和浏览器标题在保存后立即更新。</p>
                </div>
              </li>
              <li>
                <span class="impact-icon"
                  ><el-icon><Grid /></el-icon
                ></span>
                <div>
                  <strong>业务列表分页</strong>
                  <p>重新进入 6 个列表时使用新的默认分页条数。</p>
                </div>
              </li>
              <li>
                <span class="impact-icon impact-icon--purple"
                  ><el-icon><DataLine /></el-icon
                ></span>
                <div>
                  <strong>数据统计看板</strong>
                  <p>重新进入看板时使用新的默认统计时间范围。</p>
                </div>
              </li>
            </ul>

            <div class="storage-note">
              <el-icon><Lock /></el-icon>
              <span>配置仅保存在当前浏览器的 localStorage 中。</span>
            </div>
          </section>
        </aside>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onBeforeRouteLeave } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import logoUrl from '@/assets/logo.svg'
import { LOG_ACTIONS, LOG_MODULES } from '@/constants/permission'
import { recordOperationLog } from '@/utils/operationLog'
import {
  DEFAULT_SYSTEM_SETTINGS,
  PAGE_SIZE_OPTIONS,
  STATISTICS_RANGE_OPTIONS,
  areSystemSettingsEqual
} from '@/utils/systemSettings'
import { useSystemSettings } from '@/composables/useSystemSettings'

const PAGE_SIZE_META = {
  10: { title: '经典', desc: '信息密度适中，适合日常查看' },
  20: { title: '均衡', desc: '减少翻页次数，兼顾浏览效率' },
  50: { title: '高效', desc: '适合批量核对与数据筛查' }
}

const RANGE_META = {
  week: { desc: '聚焦近期业务波动，默认展示近 7 天数据' },
  month: { desc: '查看完整的月度走势，默认展示近 30 天数据' }
}

const {
  settings: savedSettings,
  refreshSettings,
  saveSettings,
  restoreDefaults
} = useSystemSettings()

const formRef = ref()
const saving = ref(false)
const resetting = ref(false)
const form = reactive({ ...DEFAULT_SYSTEM_SETTINGS })

function validateSystemName(_rule, value, callback) {
  const text = String(value ?? '').trim()
  if (!text) {
    callback(new Error('请输入系统名称'))
    return
  }
  if (text.length < 2 || text.length > 30) {
    callback(new Error('系统名称长度应为 2-30 个字符'))
    return
  }
  callback()
}

function validateSystemDescription(_rule, value, callback) {
  const text = String(value ?? '').trim()
  if (!text) {
    callback(new Error('请输入系统简介'))
    return
  }
  if (text.length < 2 || text.length > 200) {
    callback(new Error('系统简介长度应为 2-200 个字符'))
    return
  }
  callback()
}

const rules = {
  systemName: [{ validator: validateSystemName, trigger: ['blur', 'change'] }],
  systemDescription: [{ validator: validateSystemDescription, trigger: ['blur', 'change'] }],
  defaultPageSize: [{ required: true, message: '请选择默认分页条数', trigger: 'change' }],
  defaultStatisticsRange: [{ required: true, message: '请选择默认统计时间范围', trigger: 'change' }]
}

const normalizedDraft = computed(() => ({
  systemName: String(form.systemName ?? '').trim(),
  systemDescription: String(form.systemDescription ?? '').trim(),
  defaultPageSize: Number(form.defaultPageSize),
  defaultStatisticsRange: form.defaultStatisticsRange
}))

const isDirty = computed(() => !areSystemSettingsEqual(normalizedDraft.value, savedSettings.value))

const previewName = computed(
  () => String(form.systemName ?? '').trim() || DEFAULT_SYSTEM_SETTINGS.systemName
)
const previewDescription = computed(
  () => String(form.systemDescription ?? '').trim() || DEFAULT_SYSTEM_SETTINGS.systemDescription
)
const previewBrowserTitle = computed(() => `系统设置 · ${previewName.value}`)
const savedPageSizeLabel = computed(() => `${savedSettings.value.defaultPageSize} 条/页`)
const activeStatisticsRangeLabel = computed(
  () =>
    STATISTICS_RANGE_OPTIONS.find((item) => item.value === form.defaultStatisticsRange)?.label ||
    STATISTICS_RANGE_OPTIONS[0].label
)
const savedStatisticsRangeLabel = computed(
  () =>
    STATISTICS_RANGE_OPTIONS.find(
      (item) => item.value === savedSettings.value.defaultStatisticsRange
    )?.label || STATISTICS_RANGE_OPTIONS[0].label
)

function loadFormSettings() {
  const settings = refreshSettings()
  Object.assign(form, settings)
  formRef.value?.clearValidate()
}

async function handleSave() {
  if (saving.value || resetting.value || !formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  saving.value = true
  try {
    const result = saveSettings({ ...form })
    if (!result.success) {
      ElMessage.error(result.message)
      return
    }
    Object.assign(form, result.settings)
    formRef.value.clearValidate()
    recordOperationLog({
      module: LOG_MODULES.SETTINGS,
      action: LOG_ACTIONS.SETTINGS_SAVE,
      targetType: 'settings',
      targetName: '系统偏好配置',
      detail: `系统名称「${result.settings.systemName}」，默认分页 ${result.settings.defaultPageSize} 条/页，默认统计范围 ${result.settings.defaultStatisticsRange === 'week' ? '近 7 天' : '近 30 天'}`
    })
    ElMessage.success('系统设置已保存，并已应用到全局展示')
  } finally {
    saving.value = false
  }
}

async function handleReset() {
  if (resetting.value || saving.value) return

  try {
    await ElMessageBox.confirm(
      '恢复默认设置将重置系统名称、系统简介、默认分页条数和默认统计时间范围，并立即覆盖当前配置，是否继续？',
      '恢复默认设置',
      {
        confirmButtonText: '恢复默认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
  } catch {
    return
  }

  resetting.value = true
  try {
    const result = restoreDefaults()
    if (!result.success) {
      ElMessage.error(result.message)
      return
    }
    Object.assign(form, result.settings)
    formRef.value?.clearValidate()
    recordOperationLog({
      module: LOG_MODULES.SETTINGS,
      action: LOG_ACTIONS.SETTINGS_RESET,
      targetType: 'settings',
      targetName: '系统偏好配置',
      detail: '恢复系统名称、简介、默认分页条数和默认统计时间范围为初始配置'
    })
    ElMessage.success('已恢复默认设置并立即生效')
  } finally {
    resetting.value = false
  }
}

function handleBeforeUnload(event) {
  if (!isDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}

onBeforeRouteLeave(async () => {
  if (!isDirty.value) return true
  try {
    await ElMessageBox.confirm(
      '当前修改尚未保存，离开后本次修改将丢失。确定要离开吗？',
      '有未保存的修改',
      {
        confirmButtonText: '放弃修改并离开',
        cancelButtonText: '继续编辑',
        type: 'warning'
      }
    )
    return true
  } catch {
    return false
  }
})

onMounted(() => {
  loadFormSettings()
  window.addEventListener('beforeunload', handleBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>

<style scoped lang="scss">
.system-page {
  max-width: 1480px;
  margin: 0 auto;
}

.change-state {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  font-size: 12px;
  color: #15803d;
  background: #f0fdf4;
  border: 1px solid #d9f5e2;
  border-radius: 999px;
  white-space: nowrap;

  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.12);
  }

  &.is-dirty {
    color: #b45309;
    background: #fff8e8;
    border-color: #f8e3b5;

    i {
      background: #f59e0b;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.14);
    }
  }
}

.config-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(160px, 1fr)) auto;
  align-items: center;
  gap: 20px;
  padding: 17px 20px;
  margin-bottom: 18px;
}

.config-strip__item {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;

  small {
    display: block;
    margin-bottom: 3px;
    font-size: 11px;
    color: var(--zy-text-secondary);
  }

  strong {
    display: block;
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.config-strip__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  font-size: 16px;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 10px;

  &--green {
    color: #15803d;
    background: #ecfdf3;
  }

  &--purple {
    color: var(--zy-purple);
    background: #f3f0ff;
  }
}

.config-strip__status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--zy-text-secondary);
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
}

.settings-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 370px;
  align-items: start;
  gap: 18px;
}

.settings-main {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 18px;
}

.settings-card {
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-lg);
  box-shadow: var(--zy-shadow-card);

  :deep(.el-card__header) {
    padding: 18px 22px;
    border-bottom: 1px solid var(--zy-border-light);
  }

  :deep(.el-card__body) {
    padding: 22px;
  }
}

.settings-card__head {
  display: flex;
  align-items: center;
  gap: 12px;

  h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 4px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--zy-text-secondary);
  }

  > div {
    min-width: 0;
    flex: 1;
  }
}

.section-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 11px;

  &--orange {
    color: #c26a0a;
    background: #fff6e9;
  }
}

.section-badge {
  padding: 4px 9px;
  font-size: 11px;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 999px;
  white-space: nowrap;

  &--orange {
    color: #c26a0a;
    background: #fff6e9;
  }
}

.field-hint {
  width: 100%;
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--zy-text-secondary);
}

.preference-block__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 15px;

  strong {
    font-size: 14px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 5px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--zy-text-secondary);
  }
}

.current-value {
  padding: 4px 9px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 7px;
}

.preference-divider {
  height: 1px;
  margin: 22px 0;
  background: var(--zy-border-light);
}

.option-form-item {
  margin-bottom: 0;
}

.option-grid {
  display: grid;
  width: 100%;
  gap: 12px;

  &--three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  &--two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.option-card {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 11px;
  min-height: 92px;
  padding: 14px;
  text-align: left;
  background: #fbfcff;
  border: 1px solid var(--zy-border);
  border-radius: 12px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;

  &:hover {
    border-color: #b9c9f5;
    background: #ffffff;
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 3px solid rgba(31, 78, 216, 0.18);
    outline-offset: 2px;
  }

  &.is-selected {
    background: #f4f7ff;
    border-color: #6e8fe6;
    box-shadow: 0 8px 20px rgba(31, 78, 216, 0.09);

    .option-radio {
      border-color: var(--zy-primary);

      i {
        opacity: 1;
        transform: scale(1);
      }
    }
  }
}

.option-radio {
  display: grid;
  place-items: center;
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  margin-top: 1px;
  border: 1px solid #c7d0e2;
  border-radius: 50%;
  background: #ffffff;
  transition: border-color 0.1s ease;

  i {
    width: 9px;
    height: 9px;
    opacity: 0;
    background: var(--zy-primary);
    border-radius: 50%;
    transform: scale(0.5);
    transition:
      opacity 0.16s ease,
      transform 0.16s ease;
  }
}

.option-card__body {
  display: flex;
  min-width: 0;
  flex-direction: column;

  strong {
    font-size: 16px;
    font-weight: 650;
    color: var(--zy-text-primary);

    small {
      margin-left: 3px;
      font-size: 11px;
      font-weight: 400;
      color: var(--zy-text-secondary);
    }
  }

  em {
    align-self: flex-start;
    margin-top: 5px;
    padding: 2px 6px;
    font-size: 10px;
    font-style: normal;
    color: #15803d;
    background: #e8faef;
    border-radius: 5px;
  }

  > span {
    margin-top: 6px;
    font-size: 11px;
    line-height: 1.5;
    color: var(--zy-text-secondary);
  }
}

.option-card--range {
  align-items: center;
  min-height: 86px;

  .option-card__body {
    flex: 1;

    strong {
      font-size: 15px;
    }

    > span {
      margin-top: 7px;
      font-size: 12px;
      line-height: 1.6;
    }
  }
}

.range-icon {
  margin-left: auto;
  font-size: 22px;
  color: #c5d0ea;
}

.settings-aside {
  position: sticky;
  top: 18px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.preview-card,
.impact-card {
  padding: 18px;
  border: 1px solid var(--zy-border-light);
  box-shadow: var(--zy-shadow-card);
}

.aside-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 17px;

  h3 {
    font-size: 14px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 4px;
    font-size: 11px;
    color: var(--zy-text-secondary);
  }
}

.preview-tag {
  padding: 3px 8px;
  flex-shrink: 0;
  font-size: 10px;
  color: #15803d;
  background: #e9faf0;
  border-radius: 999px;

  &.is-dirty {
    color: #b45309;
    background: #fff3d9;
  }
}

.preview-group + .preview-group {
  margin-top: 17px;
}

.preview-label {
  display: block;
  margin-bottom: 7px;
  font-size: 11px;
  color: var(--zy-text-secondary);
}

.browser-preview {
  overflow: hidden;
  background: #ffffff;
  border: 1px solid var(--zy-border);
  border-radius: 10px;
  box-shadow: 0 5px 14px rgba(20, 40, 90, 0.05);

  .browser-preview__bar {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 27px;
    padding: 0 9px;
    background: #f6f8fc;
    border-bottom: 1px solid var(--zy-border-light);
  }
}

.browser-dots {
  display: flex;
  gap: 4px;

  i {
    width: 5px;
    height: 5px;
    background: #d3dae8;
    border-radius: 50%;

    &:first-child {
      background: #f0a5a5;
    }

    &:nth-child(2) {
      background: #f1cc8e;
    }

    &:nth-child(3) {
      background: #9bd5ad;
    }
  }
}

.browser-preview__title {
  overflow: hidden;
  font-size: 9px;
  color: #8c97a9;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.browser-preview__body {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 52px;
  padding: 10px 12px;

  strong {
    max-width: 42%;
    overflow: hidden;
    font-size: 11px;
    font-weight: 600;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    overflow: hidden;
    font-size: 10px;
    color: var(--zy-text-secondary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.sidebar-preview {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px 12px;
  background: linear-gradient(135deg, #10203c 0%, #0b172b 100%);
  border-radius: 10px;
  box-shadow: 0 7px 18px rgba(10, 23, 46, 0.14);
}

.sidebar-preview__logo,
.login-preview__logo {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 8px;

  img {
    width: 100%;
    height: 100%;
    display: block;
  }
}

.sidebar-preview__text {
  display: flex;
  min-width: 0;
  flex-direction: column;

  strong,
  small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 12px;
    font-weight: 600;
    color: #f5f8ff;
  }

  small {
    margin-top: 2px;
    font-size: 8px;
    color: #7284a8;
  }
}

.login-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 12px;
  background: #f7f9fe;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  > div {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  strong,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 12px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  span {
    margin-top: 3px;
    font-size: 9px;
    color: var(--zy-text-secondary);
  }
}

.impact-list {
  display: flex;
  flex-direction: column;
  gap: 15px;

  li {
    display: flex;
    align-items: flex-start;
    gap: 10px;

    > div {
      min-width: 0;
    }

    strong {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    p {
      margin-top: 4px;
      font-size: 11px;
      line-height: 1.6;
      color: var(--zy-text-secondary);
    }
  }
}

.impact-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  font-size: 14px;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 8px;

  &--green {
    color: #15803d;
    background: #ebfaef;
  }

  &--purple {
    color: var(--zy-purple);
    background: #f3f0ff;
  }
}

.storage-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 18px;
  padding: 10px 11px;
  font-size: 10px;
  line-height: 1.6;
  color: #7b879b;
  background: #f7f9fc;
  border-radius: 9px;

  .el-icon {
    margin-top: 2px;
    flex-shrink: 0;
  }
}

.full-width {
  width: 100%;
}

@media (max-width: 1180px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }

  .settings-aside {
    position: static;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  }
}

@media (max-width: 900px) {
  .config-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .config-strip__status {
    grid-column: 1 / -1;
  }

  .settings-aside {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .change-state {
    order: 3;
  }

  .config-strip {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .settings-card__head {
    flex-wrap: wrap;

    > div {
      min-width: 0;
    }

    .section-badge {
      margin-left: 48px;
    }
  }

  .preference-block__head {
    flex-direction: column;
    gap: 8px;
  }

  .option-grid--three,
  .option-grid--two {
    grid-template-columns: 1fr;
  }

  .option-card {
    min-height: auto;
  }

  .settings-card {
    :deep(.el-card__header) {
      padding: 16px;
    }

    :deep(.el-card__body) {
      padding: 18px 16px;
    }
  }
}
</style>
