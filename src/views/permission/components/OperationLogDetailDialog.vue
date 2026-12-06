<template>
  <el-dialog
    v-model="visible"
    title="操作日志详情"
    width="min(620px, calc(100vw - 32px))"
    align-center
    class="operation-log-detail-dialog"
  >
    <template v-if="log">
      <div class="log-detail-head">
        <div>
          <span>日志编号</span>
          <strong>{{ log.id }}</strong>
        </div>
        <el-tag
          :type="log.result === LOG_RESULTS.FAILED ? 'danger' : 'success'"
          effect="light"
          round
        >
          {{ log.result === LOG_RESULTS.FAILED ? '操作失败' : '操作成功' }}
        </el-tag>
      </div>

      <el-descriptions :column="2" border class="log-detail-grid">
        <el-descriptions-item label="操作人">
          {{ log.operatorName || '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="操作账号">
          {{ log.operatorAccount || '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="操作模块">
          {{ log.moduleLabel || LOG_MODULE_LABELS[log.module] || '系统维护' }}
        </el-descriptions-item>
        <el-descriptions-item label="操作内容">
          {{ log.actionLabel }}
        </el-descriptions-item>
        <el-descriptions-item label="操作结果">
          <el-tag
            :type="log.result === LOG_RESULTS.FAILED ? 'danger' : 'success'"
            size="small"
            effect="light"
            round
          >
            {{ log.result === LOG_RESULTS.FAILED ? '失败' : '成功' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">
          {{ formatDateTime(log.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="操作描述" :span="2">
          <span class="log-description">{{ log.description || log.detail || '—' }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </template>

    <template #footer>
      <el-button type="primary" @click="visible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { LOG_MODULE_LABELS, LOG_RESULTS } from '@/constants/permission'
import { formatDateTime } from '@/utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  log: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})
</script>

<style scoped lang="scss">
.log-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 16px;
  background: #f7f9fd;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  div {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  span {
    font-size: 11px;
    color: var(--zy-text-secondary);
  }

  strong {
    overflow: hidden;
    font-family: 'SFMono-Regular', Consolas, monospace;
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
    text-overflow: ellipsis;
  }
}

.log-detail-grid {
  :deep(.el-descriptions__label) {
    width: 92px;
    font-size: 12.5px;
    color: var(--zy-text-secondary);
    background: #fafbfe;
  }

  :deep(.el-descriptions__content) {
    font-size: 13px;
    color: var(--zy-text-primary);
  }
}

.log-description {
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

@media (max-width: 576px) {
  .log-detail-grid {
    :deep(.el-descriptions__body .el-descriptions__table) {
      table-layout: auto;
    }
  }
}
</style>
