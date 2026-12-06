<template>
  <el-dialog
    v-model="visible"
    title="取消订单"
    width="min(500px, calc(100vw - 32px))"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <div v-if="order" class="cancel-summary">
      <div>
        <span>订单号</span>
        <strong>{{ order.orderNo }}</strong>
      </div>
      <div>
        <span>订单金额</span>
        <strong>{{ formatCurrency(order.payAmount) }}</strong>
      </div>
    </div>

    <el-alert
      class="cancel-tip"
      type="warning"
      title="取消后订单不可恢复，请确认用户尚未付款。"
      :closable="false"
      show-icon
    />

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="cancel-form"
      @submit.prevent
    >
      <el-form-item label="取消原因" prop="reason">
        <el-select v-model="form.reason" placeholder="请选择取消原因" class="full-width">
          <el-option
            v-for="reason in CANCEL_REASONS"
            :key="reason"
            :label="reason"
            :value="reason"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="补充说明" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="100"
          show-word-limit
          placeholder="选填，最多 100 个字符"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">返回</el-button>
      <el-button type="danger" :loading="submitting" @click="handleConfirm">
        确认取消
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { CANCEL_REASONS } from '@/constants/order'
import { formatCurrency } from '@/utils/format'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  order: { type: Object, default: null },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const formRef = ref()

function createEmptyForm() {
  return { reason: '', remark: '' }
}

const form = reactive(createEmptyForm())

const rules = {
  reason: [{ required: true, message: '请选择取消原因', trigger: 'change' }],
  remark: [{ max: 100, message: '补充说明不能超过 100 个字符', trigger: 'blur' }]
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    Object.assign(form, createEmptyForm())
    nextTick(() => formRef.value?.clearValidate())
  }
)

function handleClosed() {
  Object.assign(form, createEmptyForm())
  formRef.value?.clearValidate()
}

async function handleConfirm() {
  if (!formRef.value || props.submitting) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  emit('submit', {
    reason: form.reason,
    remark: form.remark.trim()
  })
}
</script>

<style scoped lang="scss">
.cancel-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  margin-bottom: 14px;
  background: var(--zy-border-light);
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  div {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 12px 14px;
    background: #fafbfe;

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }

    strong {
      font-size: 13px;
      font-weight: 600;
      color: var(--zy-text-primary);
      font-variant-numeric: tabular-nums;
    }
  }
}

.cancel-tip {
  margin-bottom: 16px;
  border-radius: 8px;
}

.cancel-form {
  :deep(.el-form-item__label) {
    padding-bottom: 6px;
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}

.full-width {
  width: 100%;
}
</style>
