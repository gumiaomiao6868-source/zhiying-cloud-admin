<template>
  <el-dialog
    v-model="visible"
    :title="role ? `配置权限 · ${role.name}` : '配置权限'"
    width="min(920px, calc(100vw - 32px))"
    align-center
    class="role-permission-dialog"
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <div v-if="role" class="role-permission-dialog__intro">
      <div>
        <strong>{{ role.code }}</strong>
        <span>{{ role.description || '暂无角色描述' }}</span>
      </div>
      <el-tag :type="role.status === ROLE_STATUS.ENABLED ? 'success' : 'info'" effect="light" round>
        {{ role.status === ROLE_STATUS.ENABLED ? '启用中' : '已禁用' }}
      </el-tag>
    </div>

    <RolePermissionEditor
      v-model:menu-permissions="menuPermissions"
      v-model:button-permissions="buttonPermissions"
    />

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        保存权限
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ROLE_STATUS } from '@/constants/permission'
import { validateRolePermissions } from '@/utils/rolePermission'
import RolePermissionEditor from './RolePermissionEditor.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  role: { type: Object, default: null },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const menuPermissions = ref([])
const buttonPermissions = ref([])

function fillPermissions() {
  menuPermissions.value = [...(props.role?.menuPermissions || [])]
  buttonPermissions.value = [...(props.role?.buttonPermissions || [])]
}

function handleClosed() {
  menuPermissions.value = []
  buttonPermissions.value = []
}

function handleConfirm() {
  if (props.submitting) return

  const validation = validateRolePermissions(
    menuPermissions.value,
    buttonPermissions.value
  )
  if (!validation.valid) {
    ElMessage.error(validation.message)
    return
  }

  emit('submit', {
    menuPermissions: validation.menuPermissions,
    buttonPermissions: validation.buttonPermissions
  })
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fillPermissions()
  }
)
</script>

<style scoped lang="scss">
.role-permission-dialog__intro {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--zy-border-light);

  strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.2px;
    color: var(--zy-text-primary);
  }

  span {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }
}
</style>
