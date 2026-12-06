<template>
  <div class="page-container permission-page">
    <PageHeader title="权限管理" subtitle="管理平台角色、用户角色分配与操作日志">
      <template #actions>
        <el-button
          v-if="activeTab === 'role'"
          v-permission="'permission:role:create'"
          type="primary"
          @click="handleCreateRole"
        >
          <el-icon><Plus /></el-icon>
          <span>新增角色</span>
        </el-button>
      </template>
    </PageHeader>

    <el-tabs v-model="activeTab" class="permission-tabs">
      <el-tab-pane name="role">
        <template #label>
          <span class="tab-label">
            <el-icon><UserFilled /></el-icon>
            角色管理
          </span>
        </template>
        <RoleManagementPanel ref="rolePanelRef" />
      </el-tab-pane>

      <el-tab-pane name="user-role">
        <template #label>
          <span class="tab-label">
            <el-icon><Connection /></el-icon>
            用户角色
          </span>
        </template>
        <UserRolePanel />
      </el-tab-pane>

      <el-tab-pane v-if="canViewLogs" name="log" lazy>
        <template #label>
          <span class="tab-label">
            <el-icon><Document /></el-icon>
            操作日志
          </span>
        </template>
        <OperationLogPanel />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { hasPermission } from '@/utils/permission'
import { useRbacRevision } from '@/composables/useRbacRevision'
import RoleManagementPanel from './components/RoleManagementPanel.vue'
import UserRolePanel from './components/UserRolePanel.vue'
import OperationLogPanel from './components/OperationLogPanel.vue'

const activeTab = ref('role')
const rolePanelRef = ref(null)
const rbacRevision = useRbacRevision()

const canViewLogs = computed(() => {
  rbacRevision.value
  return hasPermission('permission:log:view')
})

watch(canViewLogs, (allowed) => {
  if (!allowed && activeTab.value === 'log') {
    activeTab.value = 'role'
  }
})

function handleCreateRole() {
  rolePanelRef.value?.openCreate()
}
</script>

<style scoped lang="scss">
.permission-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 18px;
    padding: 0 16px;
    background: var(--zy-bg-card);
    border: 1px solid var(--zy-border-light);
    border-radius: var(--zy-radius-lg);
    box-shadow: var(--zy-shadow-card);
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }

  :deep(.el-tabs__item) {
    height: 52px;
    padding: 0 18px;
    font-size: 14px;
    color: var(--zy-text-secondary);

    &.is-active {
      color: var(--zy-primary);
      font-weight: 600;
    }
  }

  :deep(.el-tabs__active-bar) {
    height: 3px;
    border-radius: 3px 3px 0 0;
  }

  :deep(.el-tabs__content) {
    overflow: visible;
  }
}

.tab-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  .el-icon {
    font-size: 16px;
  }
}

@media (max-width: 576px) {
  .permission-tabs {
    :deep(.el-tabs__header) {
      padding: 0 8px;
      margin-bottom: 14px;
    }

    :deep(.el-tabs__item) {
      height: 46px;
      padding: 0 12px;
      font-size: 13px;
    }
  }
}
</style>
