<template>
  <el-dialog
    v-model="visible"
    title="退款处理"
    width="min(500px, calc(100vw - 32px))"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <div v-if="order" class="refund-summary">
      <div>
        <span>订单号</span>
        <strong>{{ order.orderNo }}</strong>
      </div>
      <div>
        <span>当前状态</span>
        <strong>{{ getOrderStatusLabel(order.status) }}</strong>
      </div>
      <div class="refund-summary__amount">
        <span>退款金额</span>
        <strong>{{ formatCurrency(order.payAmount) }}</strong>
      </div>
    </div>

    <el-alert
      class="refund-tip"
      type="warning"
      title="确认后订单将变为已退款，累计销售额会同步扣减。"
      description="本阶段退款为整单退款，退款金额等于订单实付金额。"
      :closable="false"
      show-icon
    />

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="refund-form"
      @submit.prevent
    >
      <el-form-item label="退款原因" prop="reason">
        <el-select v-model="form.reason" placeholder="请选择退款原因" class="full-width">
          <el-option
            v-for="reason in REFUND_REASONS"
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
        确认退款
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { REFUND_REASONS, getOrderStatusLabel } from '@/constants/order'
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
  reason: [{ required: true, message: '请选择退款原因', trigger: 'change' }],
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
.refund-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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
      overflow: hidden;
      font-size: 13px;
      font-weight: 600;
      color: var(--zy-text-primary);
      font-variant-numeric: tabular-nums;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  &__amount strong {
    color: #dc2626 !important;
  }
}

.refund-tip {
  margin-bottom: 16px;
  border-radius: 8px;
}

.refund-form {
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

@media (max-width: 576px) {
  .refund-summary {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
