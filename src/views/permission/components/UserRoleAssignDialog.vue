<template>
  <el-dialog
    v-model="visible"
    :title="user ? `分配角色 · ${user.name}` : '分配角色'"
    width="min(780px, calc(100vw - 32px))"
    align-center
    class="user-role-assign-dialog"
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <div v-if="user" class="assign-user">
      <UserAvatar :name="user.name" :seed="user.id" :size="42" />
      <div class="assign-user__meta">
        <strong>{{ user.name }}</strong>
        <span>{{ user.account }} · {{ user.id }}</span>
      </div>
      <el-tag
        :type="user.status === 'enabled' ? 'success' : 'info'"
        effect="light"
        round
      >
        {{ user.status === 'enabled' ? '账号启用' : '账号禁用' }}
      </el-tag>
    </div>

    <div class="assign-section-head">
      <div>
        <strong>选择角色</strong>
        <p>支持多选，仅启用状态的角色可以被分配。</p>
      </div>
      <span>已选择 {{ activeSelectionCount }} 个角色</span>
    </div>

    <div v-loading="optionsLoading" class="role-option-list">
      <el-checkbox-group v-model="selectedRoleIds" class="role-option-grid">
        <el-checkbox
          v-for="role in roles"
          :key="role.id"
          :value="role.id"
          :disabled="role.status !== ROLE_STATUS.ENABLED"
          class="role-option"
          :class="{ 'is-selected': selectedRoleIds.includes(role.id) }"
        >
          <span class="role-option__content">
            <span class="role-option__title">
              <strong>{{ role.name }}</strong>
              <el-tag
                :type="role.status === ROLE_STATUS.ENABLED ? 'success' : 'info'"
                size="small"
                effect="plain"
                round
              >
                {{ role.status === ROLE_STATUS.ENABLED ? '启用' : '已禁用' }}
              </el-tag>
            </span>
            <code>{{ role.code }}</code>
            <span class="role-option__desc">{{ role.description || '暂无角色描述' }}</span>
          </span>
        </el-checkbox>
      </el-checkbox-group>

      <el-empty
        v-if="!optionsLoading && !roles.length"
        :image-size="70"
        description="暂无可配置的普通角色"
      />
    </div>

    <el-alert
      v-if="hasDisabledSelected"
      class="disabled-role-alert"
      type="warning"
      :closable="false"
      show-icon
      title="该用户当前存在已禁用角色，保存后将自动移除这些角色的关联"
    />

    <div class="diff-panel">
      <div class="diff-row">
        <span class="diff-label is-add">本次新增</span>
        <div class="diff-values">
          <el-tag
            v-for="role in addedRoles"
            :key="role.id"
            type="success"
            effect="light"
            round
            size="small"
          >
            {{ role.name }}
          </el-tag>
          <span v-if="!addedRoles.length" class="diff-empty">无新增角色</span>
        </div>
      </div>
      <div class="diff-row">
        <span class="diff-label is-remove">本次移除</span>
        <div class="diff-values">
          <el-tag
            v-for="role in removedRoles"
            :key="role.id"
            type="danger"
            effect="light"
            round
            size="small"
          >
            {{ role.name }}
          </el-tag>
          <span v-if="!removedRoles.length" class="diff-empty">无移除角色</span>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        保存角色
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ROLE_STATUS } from '@/constants/permission'
import UserAvatar from '@/views/user/components/UserAvatar.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null },
  roles: { type: Array, default: () => [] },
  optionsLoading: { type: Boolean, default: false },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const selectedRoleIds = ref([])
const initialRoleIds = ref([])

const roleMap = computed(
  () => new Map(props.roles.map((role) => [role.id, role]))
)

const assignableSelectedRoleIds = computed(() =>
  selectedRoleIds.value.filter(
    (roleId) => roleMap.value.get(roleId)?.status === ROLE_STATUS.ENABLED
  )
)

const activeSelectionCount = computed(() => assignableSelectedRoleIds.value.length)

const addedRoles = computed(() => {
  const initial = new Set(initialRoleIds.value)
  return assignableSelectedRoleIds.value
    .filter((roleId) => !initial.has(roleId))
    .map((roleId) => roleMap.value.get(roleId))
    .filter(Boolean)
})

const removedRoles = computed(() => {
  const selected = new Set(assignableSelectedRoleIds.value)
  return initialRoleIds.value
    .filter((roleId) => !selected.has(roleId))
    .map((roleId) => roleMap.value.get(roleId))
    .filter(Boolean)
})

const hasDisabledSelected = computed(() =>
  selectedRoleIds.value.some(
    (roleId) => roleMap.value.get(roleId)?.status === ROLE_STATUS.DISABLED
  )
)

function fillSelection() {
  const roleIds = Array.isArray(props.user?.roleIds) ? props.user.roleIds : []
  initialRoleIds.value = [...roleIds]
  selectedRoleIds.value = [...roleIds]
}

function handleClosed() {
  selectedRoleIds.value = []
  initialRoleIds.value = []
}

function handleConfirm() {
  if (props.submitting || !props.user) return
  emit('submit', { roleIds: [...assignableSelectedRoleIds.value] })
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fillSelection()
  }
)
</script>

<style scoped lang="scss">
.assign-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 15px;
  margin-bottom: 18px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);

  &__meta {
    flex: 1;
    min-width: 0;

    strong {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    span {
      display: block;
      margin-top: 3px;
      font-size: 12px;
      color: var(--zy-text-secondary);
    }
  }
}

.assign-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;

  strong {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 4px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }

  > span {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--zy-primary);
  }
}

.role-option-list {
  min-height: 100px;
}

.role-option-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.role-option {
  display: flex;
  align-items: flex-start;
  width: 100%;
  height: auto;
  margin: 0;
  padding: 12px 13px;
  background: #ffffff;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
  transition:
    border-color 0.2s ease,
    background 0.2s ease;

  :deep(.el-checkbox__input) {
    margin-top: 2px;
  }

  :deep(.el-checkbox__label) {
    width: 100%;
    min-width: 0;
    padding-left: 9px;
    line-height: 1.5;
    white-space: normal;
  }

  &.is-selected {
    background: #f7f9ff;
    border-color: #cdd9fa;
  }

  &.is-disabled {
    background: #fbfbfd;
    opacity: 0.78;
  }
}

.role-option__content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.role-option__title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;

  strong {
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.role-option__content code {
  align-self: flex-start;
  padding: 1px 7px;
  font-size: 11px;
  color: #3a56a8;
  background: #f3f6ff;
  border-radius: 5px;
}

.role-option__desc {
  overflow: hidden;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--zy-text-placeholder);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.disabled-role-alert {
  margin-top: 14px;
}

.diff-panel {
  margin-top: 16px;
  padding: 12px 14px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
}

.diff-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;

  & + & {
    margin-top: 9px;
    padding-top: 9px;
    border-top: 1px dashed var(--zy-border);
  }
}

.diff-label {
  width: 60px;
  flex-shrink: 0;
  padding-top: 3px;
  font-size: 12px;
  font-weight: 500;

  &.is-add {
    color: #15803d;
  }

  &.is-remove {
    color: #dc2626;
  }
}

.diff-values {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 24px;
}

.diff-empty {
  font-size: 12px;
  color: var(--zy-text-placeholder);
}

:global(.user-role-assign-dialog .el-dialog__body) {
  max-height: 68vh;
  overflow-y: auto;
  padding-top: 8px;
}

@media (max-width: 768px) {
  .role-option-grid {
    grid-template-columns: 1fr;
  }

  .assign-section-head {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
