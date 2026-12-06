<template>
  <el-table v-loading="loading" :data="data" row-key="id" class="operation-log-table">
    <el-table-column label="日志编号" min-width="182">
      <template #default="{ row }">
        <span class="log-id">{{ row.id }}</span>
      </template>
    </el-table-column>

    <el-table-column label="操作人" min-width="126">
      <template #default="{ row }">
        <div class="operator-cell">
          <strong>{{ row.operatorName || '—' }}</strong>
          <span>{{ row.operatorId || 'system' }}</span>
        </div>
      </template>
    </el-table-column>

    <el-table-column prop="operatorAccount" label="操作账号" min-width="118">
      <template #default="{ row }">
        <span class="account-text">{{ row.operatorAccount || '—' }}</span>
      </template>
    </el-table-column>

    <el-table-column label="操作模块" width="108">
      <template #default="{ row }">
        <el-tag type="info" effect="plain" round>
          {{ row.moduleLabel || LOG_MODULE_LABELS[row.module] || '系统维护' }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="操作内容" min-width="132">
      <template #default="{ row }">
        <span class="action-text">{{ row.actionLabel }}</span>
      </template>
    </el-table-column>

    <el-table-column label="操作结果" width="94" align="center">
      <template #default="{ row }">
        <el-tag
          :type="row.result === LOG_RESULTS.FAILED ? 'danger' : 'success'"
          effect="light"
          round
        >
          {{ row.result === LOG_RESULTS.FAILED ? '失败' : '成功' }}
        </el-tag>
      </template>
    </el-table-column>

    <el-table-column label="操作时间" width="158">
      <template #default="{ row }">
        <span class="time-text">{{ formatDateTime(row.createdAt) }}</span>
      </template>
    </el-table-column>

    <el-table-column label="操作" width="78" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="emit('view', row)">查看</el-button>
      </template>
    </el-table-column>

    <template #empty>
      <el-empty
        v-if="!loading"
        :image-size="90"
        description="没有找到符合条件的操作日志"
      >
        <el-button v-if="hasFilters" @click="emit('reset-filters')">清空筛选条件</el-button>
      </el-empty>
    </template>
  </el-table>
</template>

<script setup>
import { LOG_MODULE_LABELS, LOG_RESULTS } from '@/constants/permission'
import { formatDateTime } from '@/utils/format'

defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  hasFilters: { type: Boolean, default: false }
})

const emit = defineEmits(['view', 'reset-filters'])
</script>

<style scoped lang="scss">
.operation-log-table {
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

.log-id {
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 12px;
  letter-spacing: 0.2px;
  color: var(--zy-text-regular);
}

.operator-cell {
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
    color: var(--zy-text-placeholder);
  }
}

.account-text {
  font-size: 12.5px;
  color: var(--zy-text-regular);
}

.action-text {
  font-size: 12.5px;
  color: var(--zy-text-primary);
}

.time-text {
  font-size: 12px;
  color: var(--zy-text-secondary);
  font-variant-numeric: tabular-nums;
}

@media (max-width: 576px) {
  .operation-log-table :deep(.cell) {
    padding: 0 10px;
  }
}
</style>
