<template>
  <div class="user-role-panel">
    <div class="role-overview">
      <article class="overview-item">
        <span class="overview-item__icon is-blue"
          ><el-icon><UserFilled /></el-icon
        ></span>
        <div>
          <span>用户总数</span>
          <strong>{{ stats.total }}</strong>
        </div>
      </article>
      <article class="overview-item">
        <span class="overview-item__icon is-green"
          ><el-icon><CircleCheck /></el-icon
        ></span>
        <div>
          <span>已分配角色</span>
          <strong>{{ stats.assignedUsers }}</strong>
        </div>
      </article>
      <article class="overview-item">
        <span class="overview-item__icon is-gray"
          ><el-icon><CircleClose /></el-icon
        ></span>
        <div>
          <span>未分配角色</span>
          <strong>{{ stats.unassignedUsers }}</strong>
        </div>
      </article>
      <article class="overview-item">
        <span class="overview-item__icon is-orange"
          ><el-icon><Connection /></el-icon
        ></span>
        <div>
          <span>可分配角色</span>
          <strong>{{ stats.assignableRoles }}</strong>
        </div>
      </article>
    </div>

    <UserRoleFilters
      :filters="filters"
      :role-options="roleOptions"
      @search="handleFilterSearch"
      @reset="handleFilterReset"
    />

    <section class="table-panel card-panel">
      <header class="table-panel__head">
        <div class="table-panel__title">
          <h3>用户角色列表</h3>
          <p>
            共 <strong>{{ total }}</strong> 位用户<span v-if="hasFilters"> · 已应用筛选条件</span>
          </p>
        </div>
        <div class="table-panel__tools">
          <el-tooltip content="刷新列表" placement="top">
            <el-button class="refresh-btn" circle :loading="loading" @click="fetchList">
              <el-icon v-if="!loading"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </header>

      <UserRoleTable
        :data="list"
        :loading="loading"
        :has-filters="hasFilters"
        @detail="openPermissionDetail"
        @assign="openAssign"
        @remove-role="handleRemoveRole"
        @clear="handleClearRoles"
        @reset-filters="handleFilterReset"
      />

      <footer class="table-panel__footer">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </footer>
    </section>

    <UserRoleAssignDialog
      v-model="assignVisible"
      :user="assignUser"
      :roles="roleOptions"
      :options-loading="optionsLoading"
      :submitting="submitting"
      @submit="handleAssignSubmit"
    />

    <UserRolePermissionDialog
      v-model="permissionVisible"
      :detail="permissionDetail"
      :loading="permissionLoading"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { hasPermission } from '@/utils/permission'
import { ensurePermission } from '@/utils/permissionGuard'
import { useRbacRevision } from '@/composables/useRbacRevision'
import UserRoleFilters from './UserRoleFilters.vue'
import UserRoleTable from './UserRoleTable.vue'
import UserRoleAssignDialog from './UserRoleAssignDialog.vue'
import UserRolePermissionDialog from './UserRolePermissionDialog.vue'
import { useUserRoleList } from '../useUserRoleList'

const {
  loading,
  submitting,
  optionsLoading,
  list,
  total,
  roleOptions,
  stats,
  query,
  hasFilters,
  fetchList,
  handleSearch,
  handleReset,
  handlePageChange,
  handleSizeChange,
  loadUserPermissions,
  saveRoles,
  removeSingleRole,
  clearRoles
} = useUserRoleList()

const rbacRevision = useRbacRevision()
const filters = reactive({ name: '', account: '', roleId: '', status: '' })

const assignVisible = ref(false)
const assignUser = ref(null)
const permissionVisible = ref(false)
const permissionDetail = ref(null)
const permissionLoading = ref(false)

const canAssign = computed(() => {
  rbacRevision.value
  return hasPermission('permission:user-role:assign')
})

function handleFilterSearch(payload) {
  Object.assign(filters, payload)
  handleSearch(payload)
}

function handleFilterReset() {
  Object.assign(filters, { name: '', account: '', roleId: '', status: '' })
  handleReset()
}

function openAssign(row) {
  if (!ensurePermission('permission:user-role:assign')) return
  if (!canAssign.value) return
  if (row.status !== 'enabled') {
    ElMessage.warning('该用户已被禁用，不能分配角色')
    return
  }
  assignUser.value = { ...row, roleIds: [...row.roleIds] }
  assignVisible.value = true
}

async function handleAssignSubmit(payload) {
  if (!assignUser.value) return
  const success = await saveRoles(assignUser.value, payload.roleIds)
  if (success) {
    assignVisible.value = false
    if (permissionVisible.value && permissionDetail.value?.user.id === assignUser.value.id) {
      await refreshPermissionDetail(assignUser.value.id)
    }
  }
}

async function openPermissionDetail(row) {
  permissionDetail.value = null
  permissionVisible.value = true
  await refreshPermissionDetail(row.id)
}

async function refreshPermissionDetail(userId) {
  permissionLoading.value = true
  try {
    permissionDetail.value = await loadUserPermissions(userId)
  } catch {
    permissionDetail.value = null
  } finally {
    permissionLoading.value = false
  }
}

async function handleRemoveRole({ row, role }) {
  await removeSingleRole(row, role)
}

async function handleClearRoles(row) {
  await clearRoles(row)
}
</script>

<style scoped lang="scss">
.role-overview {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.overview-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 17px;
  background: var(--zy-bg-card);
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-lg);
  box-shadow: var(--zy-shadow-card);

  div {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  > div > span {
    font-size: 12px;
    color: var(--zy-text-secondary);
  }

  > div > strong {
    margin-top: 4px;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--zy-text-primary);
    font-variant-numeric: tabular-nums;
  }
}

.overview-item__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 11px;
  font-size: 18px;

  &.is-blue {
    color: var(--zy-primary);
    background: var(--zy-primary-soft);
  }

  &.is-green {
    color: #15803d;
    background: #ecfdf3;
  }

  &.is-gray {
    color: #64748b;
    background: #f1f5f9;
  }

  &.is-orange {
    color: #b45309;
    background: #fff7e6;
  }
}

.table-panel {
  overflow: hidden;
}

.table-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 22px 14px;
}

.table-panel__title {
  h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 5px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }

  strong {
    font-weight: 600;
    color: var(--zy-primary);
  }
}

.table-panel__tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.refresh-btn {
  flex-shrink: 0;
  color: var(--zy-text-secondary);
}

.table-panel__footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 22px 18px;
  border-top: 1px solid var(--zy-border-light);
}

@media (max-width: 992px) {
  .role-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px) {
  .role-overview {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .overview-item {
    padding: 13px 15px;
  }

  .table-panel__head {
    padding: 16px 14px 10px;
  }

  .table-panel__footer {
    justify-content: flex-start;
    padding: 12px 10px;
    overflow-x: auto;
  }

  .table-panel__footer :deep(.el-pagination) {
    flex-wrap: wrap;
    row-gap: 8px;
    justify-content: flex-start;
  }

  .table-panel__footer :deep(.el-pagination__jump) {
    display: none;
  }
}
</style>
