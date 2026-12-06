<template>
  <div class="page-container user-page">
    <PageHeader title="用户管理" subtitle="管理平台用户信息及账号状态">
      <template #actions>
        <el-button v-permission="'user:create'" type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>
          <span>新增用户</span>
        </el-button>
      </template>
    </PageHeader>

    <section class="filter-panel card-panel">
      <el-form class="filter-form" :inline="true" @submit.prevent>
        <el-form-item label="用户姓名">
          <el-input
            v-model="query.name"
            class="filter-input"
            placeholder="请输入用户姓名"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="手机号">
          <el-input
            v-model="query.phone"
            class="filter-input"
            placeholder="请输入手机号"
            maxlength="11"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix>
              <el-icon><Iphone /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="用户状态">
          <el-select
            v-model="query.status"
            class="filter-select"
            placeholder="全部状态"
            @change="handleSearch"
          >
            <el-option label="全部" value="" />
            <el-option label="启用" value="enabled" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>

        <el-form-item class="filter-actions">
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            <span>搜索</span>
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            <span>重置</span>
          </el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="table-panel card-panel">
      <header class="table-panel__head">
        <div class="table-panel__title">
          <h3>用户列表</h3>
          <p>
            共 <strong>{{ total }}</strong> 位用户<span v-if="hasFilters"> · 已应用筛选条件</span>
          </p>
        </div>
        <div class="table-panel__tools">
          <el-button v-permission="'user:reset'" class="restore-btn" text @click="restoreUsers">
            <el-icon><RefreshLeft /></el-icon>
            <span>恢复初始数据</span>
          </el-button>
          <el-tooltip content="刷新列表" placement="top">
            <el-button class="refresh-btn" circle :loading="loading" @click="fetchList">
              <el-icon v-if="!loading"><Refresh /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </header>

      <el-table
        v-loading="loading"
        :data="list"
        row-key="id"
        class="user-table"
      >
        <el-table-column label="用户" min-width="196">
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

        <el-table-column prop="account" label="用户账号" min-width="132">
          <template #default="{ row }">
            <span class="account-text">{{ row.account }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="phone" label="手机号码" min-width="134" />

        <el-table-column
          prop="email"
          label="用户邮箱"
          min-width="192"
          show-overflow-tooltip
        />

        <el-table-column label="注册时间" min-width="168">
          <template #default="{ row }">
            <span class="time-text">{{ formatDateTime(row.registeredAt) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="用户状态" width="108" align="center">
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

        <el-table-column v-if="hasUserActions" label="操作" width="188" fixed="right">
          <template #default="{ row }">
            <el-button v-permission="'user:view'" link type="primary" @click="openDetail(row)">查看详情</el-button>
            <el-button v-permission="'user:edit'" link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-permission="'user:delete'" link type="danger" @click="removeUser(row)">删除</el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty
            v-if="!loading"
            :image-size="90"
            description="没有找到符合条件的用户"
          >
            <el-button v-if="hasFilters" @click="handleReset">清空筛选条件</el-button>
          </el-empty>
        </template>
      </el-table>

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

    <UserFormDialog
      v-model="formVisible"
      :user="editingUser"
      :submitting="submitting"
      @submit="handleFormSubmit"
    />

    <UserDetailDialog
      v-model="detailVisible"
      :user="detailUser"
      @edit="handleEditFromDetail"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/utils/format'
import { hasAnyPermission } from '@/utils/permission'
import { ensurePermission } from '@/utils/permissionGuard'
import { useRbacRevision } from '@/composables/useRbacRevision'
import UserAvatar from './components/UserAvatar.vue'
import UserFormDialog from './components/UserFormDialog.vue'
import UserDetailDialog from './components/UserDetailDialog.vue'
import { useUserList } from './useUserList'

const {
  loading,
  submitting,
  list,
  total,
  query,
  hasFilters,
  fetchList,
  handleSearch,
  handleReset,
  handlePageChange,
  handleSizeChange,
  saveUser,
  removeUser,
  restoreUsers
} = useUserList()

const formVisible = ref(false)
const editingUser = ref(null)
const detailVisible = ref(false)
const detailUser = ref(null)

const rbacRevision = useRbacRevision()
const hasUserActions = computed(() => {
  rbacRevision.value
  return hasAnyPermission(['user:view', 'user:edit', 'user:delete'])
})

function openCreate() {
  if (!ensurePermission('user:create')) return
  editingUser.value = null
  formVisible.value = true
}

function openEdit(row) {
  if (!ensurePermission('user:edit')) return
  editingUser.value = { ...row }
  formVisible.value = true
}

function openDetail(row) {
  if (!ensurePermission('user:view')) return
  detailUser.value = row
  detailVisible.value = true
}

async function handleFormSubmit(payload) {
  const success = await saveUser(payload, editingUser.value?.id)
  if (success) {
    formVisible.value = false
  }
}

function handleEditFromDetail(user) {
  detailVisible.value = false
  openEdit(user)
}

onMounted(fetchList)
</script>

<style scoped lang="scss">
.filter-panel {
  padding: 20px 20px 4px;
  margin-bottom: 18px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;

  :deep(.el-form-item) {
    margin: 0 18px 16px 0;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  .filter-input {
    width: 200px;
  }

  .filter-select {
    width: 150px;
  }

  .filter-actions {
    margin-right: 0;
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

.refresh-btn {
  flex-shrink: 0;
  color: var(--zy-text-secondary);
}

.table-panel__tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.restore-btn {
  font-size: 12.5px;
  color: var(--zy-text-secondary);
}

.user-table {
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

.time-text {
  font-size: 12.5px;
  color: var(--zy-text-secondary);
  font-variant-numeric: tabular-nums;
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

.table-panel__footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 22px 18px;
  border-top: 1px solid var(--zy-border-light);
}

@media (max-width: 768px) {
  .filter-panel {
    padding: 16px 16px 2px;
  }

  .filter-form {
    :deep(.el-form-item) {
      display: flex;
      width: 100%;
      margin-right: 0;
    }

    :deep(.el-form-item__content) {
      flex: 1;
    }

    .filter-input,
    .filter-select {
      width: 100%;
    }
  }
}

@media (max-width: 576px) {
  .table-panel__head {
    padding: 16px 14px 10px;
  }

  .user-table :deep(.cell) {
    padding: 0 10px;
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
