<template>
  <el-table
    v-loading="loading"
    :data="data"
    row-key="id"
    class="user-role-table"
    :row-class-name="rowClassName"
  >
    <el-table-column label="用户" min-width="188">
      <template #default="{ row }">
        <div class="user-cell">
          <UserAvatar :name="row.name" :seed="row.id" :size="38" />
          <div class="user-cell__meta">
            <strong>{{ row.name }}</strong>
            <span>{{ row.id }}</span>
          </div>
        </div>
      </template>
    </el-table-column>

    <el-table-column prop="account" label="登录账号" min-width="132">
      <template #default="{ row }">
        <span class="account-text">{{ row.account }}</span>
      </template>
    </el-table-column>

    <el-table-column label="用户状态" width="104" align="center">
      <template #default="{ row }">
        <el-tag
          class="status-tag"
          :type="row.status === 'enabled' ? 'success' : 'info'"
          effect="light"
          round
        >
          <span class="status-dot"></span>
          {{ row.status === 'enabled' ? '启用' : '禁用' }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="当前角色" min-width="260">
      <template #default="{ row }">
        <div v-if="row.roles.length" class="role-tags">
          <el-tag
            v-for="role in row.roles"
            :key="role.id"
            :type="role.status === ROLE_STATUS.ENABLED ? 'primary' : 'info'"
            :closable="hasAssignPermission"
            effect="light"
            round
            class="role-tag"
            :title="hasAssignPermission ? `移除角色「${role.name}」` : role.name"
            @close="emit('remove-role', { row, role })"
          >
            {{ role.name }}
            <span v-if="role.status !== ROLE_STATUS.ENABLED" class="role-tag__disabled">
              已禁用
            </span>
          </el-tag>
        </div>
        <span v-else class="empty-role">未分配角色</span>
      </template>
    </el-table-column>

    <el-table-column label="角色数量" width="92" align="center">
      <template #default="{ row }">
        <span class="role-count" :class="{ 'is-empty': !row.roleCount }">
          {{ row.roleCount }}
        </span>
      </template>
    </el-table-column>

    <el-table-column label="操作" :width="hasAssignPermission ? 246 : 112" fixed="right">
      <template #default="{ row }">
        <div class="row-actions">
          <el-button link type="primary" @click="emit('detail', row)">
            权限详情
          </el-button>
          <el-button
            v-permission="'permission:user-role:assign'"
            link
            type="primary"
            :disabled="row.status !== 'enabled'"
            :title="row.status !== 'enabled' ? '禁用用户不能分配角色' : ''"
            @click="emit('assign', row)"
          >
            {{ row.roleCount ? '编辑角色' : '分配角色' }}
          </el-button>
          <el-button
            v-permission="'permission:user-role:assign'"
            link
            type="danger"
            :disabled="!row.roleCount"
            @click="emit('clear', row)"
          >
            解除全部
          </el-button>
        </div>
      </template>
    </el-table-column>

    <template #empty>
      <el-empty
        v-if="!loading"
        :image-size="90"
        description="没有找到符合条件的用户"
      >
        <el-button v-if="hasFilters" @click="emit('reset-filters')">清空筛选条件</el-button>
      </el-empty>
    </template>
  </el-table>
</template>

<script setup>
import { computed } from 'vue'
import { ROLE_STATUS } from '@/constants/permission'
import { hasPermission } from '@/utils/permission'
import { useRbacRevision } from '@/composables/useRbacRevision'
import UserAvatar from '@/views/user/components/UserAvatar.vue'

defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  hasFilters: { type: Boolean, default: false }
})

const emit = defineEmits(['detail', 'assign', 'remove-role', 'clear', 'reset-filters'])

const rbacRevision = useRbacRevision()
const hasAssignPermission = computed(() => {
  rbacRevision.value
  return hasPermission('permission:user-role:assign')
})

function rowClassName({ row }) {
  return row.status === 'disabled' ? 'is-disabled' : ''
}
</script>

<style scoped lang="scss">
.user-role-table {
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

.user-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;

    strong {
      overflow: hidden;
      font-size: 13px;
      font-weight: 500;
      color: var(--zy-text-primary);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    span {
      font-size: 11px;
      letter-spacing: 0.3px;
      color: var(--zy-text-placeholder);
    }
  }
}

.account-text {
  font-size: 13px;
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

.role-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.role-tag {
  max-width: 100%;

  :deep(.el-tag__content) {
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.role-tag__disabled {
  margin-left: 3px;
  font-size: 10.5px;
  opacity: 0.8;
}

.empty-role {
  font-size: 12.5px;
  color: var(--zy-text-placeholder);
}

.role-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--zy-primary);
  font-variant-numeric: tabular-nums;

  &.is-empty {
    font-weight: 400;
    color: var(--zy-text-placeholder);
  }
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

@media (max-width: 576px) {
  .user-role-table :deep(.cell) {
    padding: 0 10px;
  }
}
</style>
