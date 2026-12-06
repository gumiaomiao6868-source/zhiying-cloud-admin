<template>
  <el-dialog
    v-model="visible"
    title="用户权限详情"
    width="min(920px, calc(100vw - 32px))"
    align-center
    class="user-role-permission-dialog"
  >
    <div v-loading="loading" class="permission-detail">
      <template v-if="detail">
        <div class="detail-user">
          <UserAvatar :name="detail.user.name" :seed="detail.user.id" :size="44" />
          <div class="detail-user__meta">
            <strong>{{ detail.user.name }}</strong>
            <span>{{ detail.user.account }} · {{ detail.user.id }}</span>
          </div>
          <el-tag
            :type="detail.user.status === 'enabled' ? 'success' : 'info'"
            effect="light"
            round
          >
            {{ detail.user.status === 'enabled' ? '账号启用' : '账号禁用' }}
          </el-tag>
        </div>

        <section class="detail-section">
          <header class="detail-section__head">
            <strong>已分配角色</strong>
            <span>共 {{ detail.assignedRoles.length }} 个角色</span>
          </header>

          <div v-if="detail.assignedRoles.length" class="assigned-roles">
            <el-tag
              v-for="role in detail.assignedRoles"
              :key="role.id"
              :type="role.active ? 'primary' : 'info'"
              effect="light"
              round
            >
              {{ role.name }}
              <span class="role-status">{{ role.active ? '生效中' : '已禁用' }}</span>
            </el-tag>
          </div>
          <p v-else class="detail-empty">该用户暂未分配任何角色，不具备业务页面访问权限。</p>
        </section>

        <el-alert
          v-if="detail.user.status !== 'enabled'"
          class="detail-alert"
          type="warning"
          :closable="false"
          show-icon
          title="该用户账号已被禁用，当前无法登录，以下权限不会实际生效"
        />

        <el-alert
          v-if="detail.disabledRoles.length"
          class="detail-alert"
          type="info"
          :closable="false"
          show-icon
          :title="`已禁用的 ${detail.disabledRoles.map((role) => role.name).join('、')} 不参与权限计算`"
        />

        <div class="permission-summary">
          <div>
            <span>有效菜单权限</span>
            <strong>{{ detail.menuPermissions.length }}</strong>
          </div>
          <div>
            <span>有效按钮权限</span>
            <strong>{{ detail.buttonPermissions.length }}</strong>
          </div>
          <div>
            <span>实际生效角色</span>
            <strong>{{ detail.activeRoles.length }}</strong>
          </div>
          <div>
            <span>合并方式</span>
            <strong class="is-text">多角色并集</strong>
          </div>
        </div>

        <p v-if="detail.activeRoles.length > 1" class="merge-note">
          当前用户同时拥有
          <strong>{{ detail.activeRoles.map((role) => role.name).join(' + ') }}</strong>
          多个角色，最终权限已按现有统一规则取并集。
        </p>

        <section class="detail-section">
          <header class="detail-section__head">
            <strong>最终权限明细</strong>
            <span>禁用角色不参与计算</span>
          </header>

          <div class="permission-grid">
            <article
              v-for="module in PERMISSION_MODULES"
              :key="module.key"
              class="permission-module"
              :class="{ 'is-active': isModuleActive(module) }"
            >
              <header class="permission-module__head">
                <strong>{{ module.label }}</strong>
                <el-tag
                  :type="isModuleActive(module) ? 'success' : 'info'"
                  size="small"
                  effect="plain"
                  round
                >
                  {{ isModuleActive(module) ? '已授权' : '未授权' }}
                </el-tag>
              </header>

              <div class="module-menu" :class="{ 'is-active': isModuleActive(module) }">
                <el-icon :size="13">
                  <Select v-if="isModuleActive(module)" />
                  <Close v-else />
                </el-icon>
                <span>菜单访问</span>
                <code>{{ module.menuPermission }}</code>
              </div>

              <div v-if="module.categories.length" class="module-buttons">
                <div
                  v-for="category in module.categories"
                  :key="category.key"
                  class="module-category"
                >
                  <span class="module-category__label">{{ category.label }}</span>
                  <div class="module-category__list">
                    <span
                      v-for="permission in category.permissions"
                      :key="permission.key"
                      class="permission-item"
                      :class="{ 'is-active': isButtonActive(permission.key) }"
                      :title="permission.key"
                    >
                      <el-icon :size="12">
                        <Select v-if="isButtonActive(permission.key)" />
                        <Close v-else />
                      </el-icon>
                      {{ permission.label }}
                    </span>
                  </div>
                </div>
              </div>
              <p v-else class="module-empty">该模块暂无独立操作权限</p>
            </article>
          </div>
        </section>
      </template>

      <el-empty
        v-else-if="!loading"
        :image-size="80"
        description="暂无权限数据"
      />
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { PERMISSION_MODULES } from '@/utils/rolePermission'
import UserAvatar from '@/views/user/components/UserAvatar.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detail: { type: Object, default: null },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const menuSet = computed(() => new Set(props.detail?.menuPermissions || []))
const buttonSet = computed(() => new Set(props.detail?.buttonPermissions || []))

function isModuleActive(module) {
  return menuSet.value.has(module.menuPermission)
}

function isButtonActive(permission) {
  return buttonSet.value.has(permission)
}
</script>

<style scoped lang="scss">
.permission-detail {
  min-height: 160px;
}

.detail-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 15px;
  margin-bottom: 16px;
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

.detail-section {
  margin-bottom: 16px;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    strong {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }
  }
}

.assigned-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.role-status {
  margin-left: 4px;
  font-size: 10.5px;
  opacity: 0.8;
}

.detail-empty {
  padding: 12px 14px;
  font-size: 12.5px;
  color: var(--zy-text-placeholder);
  background: #fafbfe;
  border: 1px dashed var(--zy-border);
  border-radius: var(--zy-radius-md);
}

.detail-alert {
  margin-bottom: 12px;
}

.permission-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;

  > div {
    padding: 11px 13px;
    background: #fafbfe;
    border: 1px solid var(--zy-border-light);
    border-radius: var(--zy-radius-md);
  }

  span {
    display: block;
    font-size: 11.5px;
    color: var(--zy-text-secondary);
  }

  strong {
    display: block;
    margin-top: 4px;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--zy-primary);
    font-variant-numeric: tabular-nums;

    &.is-text {
      font-size: 13px;
      line-height: 1.6;
      color: var(--zy-text-primary);
    }
  }
}

.merge-note {
  margin: -2px 0 16px;
  padding: 9px 13px;
  font-size: 12px;
  line-height: 1.6;
  color: #1f4ed8;
  background: #f3f6ff;
  border-radius: var(--zy-radius-md);

  strong {
    font-weight: 600;
  }
}

.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.permission-module {
  padding: 13px 14px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
  opacity: 0.82;

  &.is-active {
    background: #ffffff;
    border-color: #d8e2fb;
    opacity: 1;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;

    strong {
      font-size: 13px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }
  }
}

.module-menu {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  background: #f4f6fb;
  border-radius: 6px;

  &.is-active {
    color: #15803d;
    background: #ecfdf3;
  }

  code {
    margin-left: auto;
    font-size: 10.5px;
    color: inherit;
    opacity: 0.75;
  }
}

.module-buttons {
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px dashed var(--zy-border);
}

.module-category {
  display: flex;
  gap: 9px;

  & + & {
    margin-top: 6px;
  }
}

.module-category__label {
  width: 46px;
  flex-shrink: 0;
  padding-top: 2px;
  font-size: 11px;
  color: var(--zy-text-placeholder);
}

.module-category__list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  min-width: 0;
}

.permission-item {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  color: #a2abba;

  &.is-active {
    color: var(--zy-text-regular);
  }

  .el-icon {
    color: #c3cad8;
  }

  &.is-active .el-icon {
    color: #16a34a;
  }
}

.module-empty {
  margin-top: 9px;
  padding-top: 9px;
  font-size: 11.5px;
  color: var(--zy-text-placeholder);
  border-top: 1px dashed var(--zy-border);
}

:global(.user-role-permission-dialog .el-dialog__body) {
  max-height: 70vh;
  overflow-y: auto;
  padding-top: 8px;
}

@media (max-width: 768px) {
  .permission-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .permission-grid {
    grid-template-columns: 1fr;
  }
}
</style>
