<template>
  <div class="operation-log-panel">
    <section class="filter-panel card-panel">
      <el-form class="filter-form" :inline="true" @submit.prevent>
        <el-form-item label="操作人">
          <el-input
            v-model="form.operator"
            class="filter-input"
            placeholder="请输入姓名或账号"
            clearable
            @keyup.enter="submit"
            @clear="submit"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="操作模块">
          <el-select v-model="form.module" class="filter-select" placeholder="全部模块">
            <el-option label="全部模块" value="" />
            <el-option
              v-for="item in LOG_MODULE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="操作结果">
          <el-select v-model="form.result" class="filter-select is-short" placeholder="全部结果">
            <el-option label="全部结果" value="" />
            <el-option
              v-for="item in LOG_RESULT_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item class="filter-actions">
          <el-button type="primary" @click="submit">
            <el-icon><Search /></el-icon>
            <span>搜索</span>
          </el-button>
          <el-button @click="reset">
            <el-icon><RefreshLeft /></el-icon>
            <span>重置</span>
          </el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="table-panel card-panel">
      <header class="table-panel__head">
        <div class="table-panel__title">
          <h3>操作日志列表</h3>
          <p>
            共 <strong>{{ total }}</strong> 条记录<span v-if="hasFilters"> · 已应用筛选条件</span>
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

      <OperationLogTable
        :data="list"
        :loading="loading"
        :has-filters="hasFilters"
        @view="openDetail"
        @reset-filters="reset"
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

    <OperationLogDetailDialog v-model="detailVisible" :log="currentLog" />
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { LOG_MODULE_OPTIONS, LOG_RESULT_OPTIONS } from '@/constants/permission'
import OperationLogTable from './OperationLogTable.vue'
import OperationLogDetailDialog from './OperationLogDetailDialog.vue'
import { useOperationLog } from '../useOperationLog'

const {
  loading,
  list,
  total,
  query,
  hasFilters,
  fetchList,
  handleSearch,
  handleReset,
  handlePageChange,
  handleSizeChange
} = useOperationLog()

const form = reactive({ operator: '', module: '', result: '' })
const detailVisible = ref(false)
const currentLog = ref(null)

function submit() {
  handleSearch({
    operator: form.operator.trim(),
    module: form.module,
    result: form.result
  })
}

function reset() {
  Object.assign(form, { operator: '', module: '', result: '' })
  handleReset()
}

function openDetail(row) {
  currentLog.value = row
  detailVisible.value = true
}
</script>

<style scoped lang="scss">
.filter-panel {
  padding: 20px 20px 4px;
  margin: 0 0 18px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;

  :deep(.el-form-item) {
    margin: 0 16px 16px 0;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  .filter-input {
    width: 204px;
  }

  .filter-select {
    width: 150px;

    &.is-short {
      width: 132px;
    }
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

@media (max-width: 1200px) {
  .filter-form .filter-input {
    width: 180px;
  }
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
    .filter-select,
    .filter-select.is-short {
      width: 100%;
    }
  }
}

@media (max-width: 576px) {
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
