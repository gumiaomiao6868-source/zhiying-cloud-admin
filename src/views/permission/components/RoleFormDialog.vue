<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑角色' : '新增角色'"
    width="min(920px, calc(100vw - 32px))"
    align-center
    class="role-form-dialog"
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="role-form"
      @submit.prevent
    >
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12">
          <el-form-item label="角色名称" prop="name">
            <el-input
              v-model="form.name"
              placeholder="请输入角色名称"
              maxlength="20"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="角色编码" prop="code">
            <el-input
              v-model="form.code"
              placeholder="字母开头，2-32 位字母、数字、下划线或短横线"
              maxlength="32"
              autocomplete="off"
              :disabled="isEdit"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="角色状态" prop="status">
            <el-radio-group
              v-model="form.status"
              class="status-group"
              :disabled="isEdit && !canChangeStatus"
            >
              <el-radio :value="ROLE_STATUS.ENABLED">启用</el-radio>
              <el-radio :value="ROLE_STATUS.DISABLED">禁用</el-radio>
            </el-radio-group>
            <p v-if="isEdit && !canChangeStatus" class="field-hint">
              当前账号没有修改角色状态的权限
            </p>
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="角色描述" prop="description">
            <el-input
              v-model="form.description"
              placeholder="简要说明该角色的职责范围（选填）"
              maxlength="100"
              show-word-limit
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <div v-if="isEdit" class="permission-summary">
        <div>
          <strong>权限配置</strong>
          <p>
            当前已配置 {{ form.menuPermissions.length }} 个菜单、{{
              form.buttonPermissions.length
            }}
            项操作权限，请在角色列表中通过「配置权限」调整。
          </p>
        </div>
        <el-tag type="info" effect="plain" round>权限配置与资料编辑分离</el-tag>
      </div>

      <RolePermissionEditor
        v-else
        v-model:menu-permissions="form.menuPermissions"
        v-model:button-permissions="form.buttonPermissions"
      />
    </el-form>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ROLE_STATUS } from '@/constants/permission'
import { validateRolePermissions } from '@/utils/rolePermission'
import RolePermissionEditor from './RolePermissionEditor.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  role: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
  canChangeStatus: { type: Boolean, default: true }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isEdit = computed(() => Boolean(props.role?.id))
const formRef = ref()

function createEmptyForm() {
  return {
    id: '',
    name: '',
    code: '',
    description: '',
    status: ROLE_STATUS.ENABLED,
    menuPermissions: [],
    buttonPermissions: []
  }
}

const form = reactive(createEmptyForm())

const rules = computed(() => ({
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 20, message: '角色名称长度为 2-20 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    {
      pattern: /^[A-Za-z][A-Za-z0-9_-]{1,31}$/,
      message: '角色编码需以字母开头，由 2-32 位字母、数字、下划线或短横线组成',
      trigger: 'blur'
    }
  ],
  status: [{ required: true, message: '请选择角色状态', trigger: 'change' }],
  description: [{ max: 100, message: '角色描述不能超过 100 个字符', trigger: 'blur' }]
}))

function fillForm() {
  Object.assign(form, createEmptyForm())
  if (props.role) {
    Object.assign(form, {
      id: props.role.id,
      name: props.role.name,
      code: props.role.code,
      description: props.role.description || '',
      status: props.role.status,
      menuPermissions: [...(props.role.menuPermissions || [])],
      buttonPermissions: [...(props.role.buttonPermissions || [])]
    })
  }
  nextTick(() => formRef.value?.clearValidate())
}

function handleClosed() {
  Object.assign(form, createEmptyForm())
  formRef.value?.clearValidate()
}

async function handleConfirm() {
  if (!formRef.value || props.submitting) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  const payload = {
    name: form.name.trim(),
    description: form.description.trim(),
    status: form.status
  }

  if (!isEdit.value) {
    if (!form.menuPermissions.length) {
      ElMessage.warning('请至少选择一个菜单权限')
      return
    }

    const validation = validateRolePermissions(
      form.menuPermissions,
      form.buttonPermissions
    )
    if (!validation.valid) {
      ElMessage.error(validation.message)
      return
    }

    payload.code = form.code.trim()
    payload.menuPermissions = validation.menuPermissions
    payload.buttonPermissions = validation.buttonPermissions
  }

  emit('submit', payload)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fillForm()
  }
)
</script>

<style scoped lang="scss">
.role-form {
  padding-top: 2px;

  :deep(.el-form-item__label) {
    padding-bottom: 6px;
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}

.status-group {
  display: flex;
  align-items: center;
  height: 32px;

  :deep(.el-radio) {
    margin-right: 20px;
  }
}

.field-hint {
  margin-top: 2px;
  font-size: 11.5px;
  color: var(--zy-text-placeholder);
}

.permission-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 15px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);

  strong {
    font-size: 13.5px;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 4px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }
}

:global(.role-form-dialog .el-dialog__body),
:global(.role-permission-dialog .el-dialog__body) {
  max-height: 68vh;
  overflow-y: auto;
  padding-top: 8px;
}

@media (max-width: 576px) {
  .permission-summary {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
