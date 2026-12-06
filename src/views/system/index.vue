<template>
  <div class="page-container system-page">
    <PageHeader title="系统设置" subtitle="维护平台基础信息与默认使用偏好">
      <template #actions>
        <el-button type="primary" :loading="saving" @click="handleSave">
          <el-icon><Check /></el-icon>
          <span>保存设置</span>
        </el-button>
      </template>
    </PageHeader>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="system-settings-form"
      @submit.prevent
    >
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="settings-card__head">
            <div>
              <h3>基础设置</h3>
              <p>维护平台名称和简介，保存后会在本页面回显。</p>
            </div>
          </div>
        </template>

        <el-row :gutter="20">
          <el-col :xs="24" :md="12">
            <el-form-item label="系统名称" prop="systemName">
              <el-input
                v-model="form.systemName"
                maxlength="30"
                show-word-limit
                placeholder="请输入系统名称"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24">
            <el-form-item label="系统简介" prop="systemDescription">
              <el-input
                v-model="form.systemDescription"
                type="textarea"
                :rows="3"
                maxlength="200"
                show-word-limit
                placeholder="请输入系统简介"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="settings-card__head">
            <div>
              <h3>偏好设置</h3>
              <p>保存后，重新进入列表页或数据统计页生效。</p>
            </div>
            <el-button type="danger" plain :loading="resetting" @click="handleReset">
              <el-icon><RefreshLeft /></el-icon>
              <span>恢复默认设置</span>
            </el-button>
          </div>
        </template>

        <el-row :gutter="20">
          <el-col :xs="24" :md="12">
            <el-form-item label="默认分页条数" prop="defaultPageSize">
              <el-select v-model="form.defaultPageSize" class="full-width">
                <el-option
                  v-for="size in PAGE_SIZE_OPTIONS"
                  :key="size"
                  :label="`${size} 条/页`"
                  :value="size"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="12">
            <el-form-item label="默认统计时间范围" prop="defaultStatisticsRange">
              <el-radio-group v-model="form.defaultStatisticsRange">
                <el-radio
                  v-for="item in STATISTICS_RANGE_OPTIONS"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
    </el-form>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import {
  DEFAULT_SYSTEM_SETTINGS,
  PAGE_SIZE_OPTIONS,
  STATISTICS_RANGE_OPTIONS,
  getSystemSettings,
  resetSystemSettings,
  saveSystemSettings
} from '@/utils/systemSettings'

const formRef = ref()
const saving = ref(false)
const resetting = ref(false)
const form = reactive({ ...DEFAULT_SYSTEM_SETTINGS })

const rules = {
  systemName: [
    { required: true, message: '请输入系统名称', trigger: 'blur' },
    { min: 2, max: 30, message: '系统名称长度应为 2-30 个字符', trigger: 'blur' }
  ],
  systemDescription: [
    { max: 200, message: '系统简介不能超过 200 个字符', trigger: 'blur' }
  ],
  defaultPageSize: [
    { required: true, message: '请选择默认分页条数', trigger: 'change' }
  ],
  defaultStatisticsRange: [
    { required: true, message: '请选择默认统计时间范围', trigger: 'change' }
  ]
}

function loadSettings() {
  Object.assign(form, getSystemSettings())
}

async function handleSave() {
  if (saving.value || !formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  saving.value = true
  try {
    const result = saveSystemSettings({ ...form })
    if (!result.success) {
      ElMessage.error(result.message)
      return
    }
    Object.assign(form, result.settings)
    ElMessage.success('系统设置已保存')
  } finally {
    saving.value = false
  }
}

async function handleReset() {
  if (resetting.value) return

  try {
    await ElMessageBox.confirm(
      '恢复默认设置将重置系统名称、系统简介、默认分页条数和默认统计时间范围，是否继续？',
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
    const result = resetSystemSettings()
    if (!result.success) {
      ElMessage.error(result.message)
      return
    }
    Object.assign(form, result.settings)
    formRef.value?.clearValidate()
    ElMessage.success('已恢复默认设置')
  } finally {
    resetting.value = false
  }
}

onMounted(loadSettings)
</script>

<style scoped lang="scss">
.system-settings-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.settings-card {
  border-color: var(--zy-border-light);
  border-radius: var(--zy-radius-lg);

  :deep(.el-card__header) {
    padding: 18px 22px;
    border-bottom: 1px solid var(--zy-border-light);
  }

  :deep(.el-card__body) {
    padding: 22px 22px 6px;
  }
}

.settings-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  h3 {
    font-size: 15px;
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

.full-width {
  width: 100%;
}

@media (max-width: 768px) {
  .settings-card__head {
    flex-direction: column;

    .el-button {
      align-self: flex-start;
    }
  }

  .settings-card {
    :deep(.el-card__header) {
      padding: 16px 16px;
    }

    :deep(.el-card__body) {
      padding: 18px 16px 2px;
    }
  }
}
</style>
