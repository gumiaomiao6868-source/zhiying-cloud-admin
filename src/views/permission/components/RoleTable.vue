<template>
  <el-table
    v-loading="loading"
    :data="data"
    row-key="id"
    class="role-table"
    :row-class-name="rowClassName"
  >
    <el-table-column label="角色名称" min-width="174">
      <template #default="{ row }">
        <div class="role-name-cell">
          <span class="role-name-cell__icon" :class="{ 'is-builtin': isBuiltIn(row) }">
            <el-icon :size="15">
              <Lock v-if="isBuiltIn(row)" />
              <UserFilled v-else />
            </el-icon>
          </span>
          <div>
            <div class="role-name-cell__title">
              <strong>{{ row.name }}</strong>
              <el-tag v-if="isBuiltIn(row)" type="danger" size="small" effect="light" round>
                内置
              </el-tag>
            </div>
            <span>{{ row.id }}</span>
          </div>
        </div>
      </template>
    </el-table-column>

    <el-table-column label="角色编码" width="154">
      <template #default="{ row }">
        <span class="code-text">{{ row.code }}</span>
      </template>
    </el-table-column>

    <el-table-column label="角色描述" min-width="220" show-overflow-tooltip>
      <template #default="{ row }">
        <span class="description-text">{{ row.description || '暂无角色描述' }}</span>
      </template>
    </el-table-column>

    <el-table-column label="角色状态" width="98" align="center">
      <template #default="{ row }">
        <el-tag
          class="status-tag"
          :type="row.status === ROLE_STATUS.ENABLED ? 'success' : 'info'"
          effect="light"
          round
        >
          <span class="status-dot"></span>
          {{ row.status === ROLE_STATUS.ENABLED ? '启用' : '禁用' }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="关联用户" width="112" align="center">
      <template #default="{ row }">
        <span class="user-count" :class="{ 'is-empty': !row.userCount }">
          {{ row.userCount ? `${row.userCount} 人` : '未分配' }}
        </span>
      </template>
    </el-table-column>

    <el-table-column label="创建时间" width="156">
      <template #default="{ row }">
        <span class="time-text">{{ formatDateTime(row.createdAt) }}</span>
      </template>
    </el-table-column>

    <el-table-column v-if="hasRoleActions" label="操作" width="286" fixed="right">
      <template #default="{ row }">
        <div v-if="isBuiltIn(row)" class="protected-tip">
          <el-icon :size="13"><Lock /></el-icon>
          <span>超级管理员受系统保护</span>
        </div>
        <div v-else class="row-actions">
          <el-button
            v-permission="'permission:role:grant'"
            link
            type="primary"
            @click="emit('grant', row)"
          >
            配置权限
          </el-button>
          <el-button
            v-permission="'permission:role:edit'"
            link
            type="primary"
            @click="emit('edit', row)"
          >
            编辑
          </el-button>
          <el-button
            v-permission="'permission:role:status'"
            link
            :type="row.status === ROLE_STATUS.ENABLED ? 'warning' : 'success'"
            :loading="statusUpdatingId === row.id"
            @click="emit('toggle-status', row)"
          >
            {{ row.status === ROLE_STATUS.ENABLED ? '禁用' : '启用' }}
          </el-button>
          <el-button
            v-permission="'permission:role:delete'"
            link
            type="danger"
            @click="emit('remove', row)"
          >
            删除
          </el-button>
        </div>
      </template>
    </el-table-column>

    <template #empty>
      <el-empty
        v-if="!loading"
        :image-size="90"
        description="没有找到符合条件的角色"
      >
        <el-button v-if="hasFilters" @click="emit('reset-filters')">清空筛选条件</el-button>
      </el-empty>
    </template>
  </el-table>
</template>

<script setup>
import { computed } from 'vue'
import {
  ROLE_STATUS,
  SUPER_ADMIN_ROLE_CODE,
  SUPER_ADMIN_ROLE_ID
} from '@/constants/permission'
import { hasAnyPermission } from '@/utils/permission'
import { useRbacRevision } from '@/composables/useRbacRevision'
import { formatDateTime } from '@/utils/format'

defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  hasFilters: { type: Boolean, default: false },
  statusUpdatingId: { type: String, default: '' }
})

const emit = defineEmits(['edit', 'grant', 'toggle-status', 'remove', 'reset-filters'])

const rbacRevision = useRbacRevision()

const hasRoleActions = computed(() => {
  rbacRevision.value
  return hasAnyPermission([
    'permission:role:grant',
    'permission:role:edit',
    'permission:role:status',
    'permission:role:delete'
  ])
})

function isBuiltIn(row) {
  return row.id === SUPER_ADMIN_ROLE_ID || row.code === SUPER_ADMIN_ROLE_CODE
}

function rowClassName({ row }) {
  return row.status === ROLE_STATUS.DISABLED ? 'is-disabled' : ''
}
</script>

<style scoped lang="scss">
.role-table {
  width: 100%;
  --el-table-header-bg-color: #fafbfe;
  --el-table-border-color: var(--zy-border-light);
  --el-table-row-hover-bg-color: #f8faff;

  :deep(th.el-table__cell) {
    height: 46px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--zy-text-secondary);
    background: #fafbfe;
  }

  :deep(td.el-table__cell) {
    padding: 12px 0;
    border-bottom-color: var(--zy-border-light);
  }

  :deep(.cell) {
    padding: 0 14px;
  }

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }

  :deep(.el-table__row.is-disabled > td.el-table__cell) {
    background: #fcfcfd;
  }
}

.role-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  &__icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    color: var(--zy-primary);
    background: var(--zy-primary-soft);
    border-radius: 9px;

    &.is-builtin {
      color: #c2410c;
      background: #fff3eb;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  strong {
    overflow: hidden;
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > div > span {
    display: block;
    margin-top: 3px;
    font-size: 11px;
    letter-spacing: 0.3px;
    color: var(--zy-text-placeholder);
  }
}

.code-text {
  display: inline-block;
  padding: 2px 8px;
  font-size: 11.5px;
  color: #3a56a8;
  background: #f3f6ff;
  border-radius: 6px;
  font-variant-numeric: tabular-nums;
}

.description-text {
  font-size: 12.5px;
  color: var(--zy-text-regular);
}

.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.user-count {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--zy-primary);
  font-variant-numeric: tabular-nums;

  &.is-empty {
    font-weight: 400;
    color: var(--zy-text-placeholder);
  }
}

.time-text {
  font-size: 12px;
  color: var(--zy-text-secondary);
  font-variant-numeric: tabular-nums;
}

.row-actions {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;

  :deep(.el-button + .el-button) {
    margin-left: 8px;
  }

  :deep(.el-button) {
    font-size: 12.5px;
  }
}

.protected-tip {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--zy-text-placeholder);
}

@media (max-width: 576px) {
  .role-table :deep(.cell) {
    padding: 0 10px;
  }
}
</style>
