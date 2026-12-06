<template>
  <el-dialog
    v-model="visible"
    title="订单发货"
    width="min(500px, calc(100vw - 32px))"
    align-center
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <div v-if="order" class="ship-summary">
      <div>
        <span>订单号</span>
        <strong>{{ order.orderNo }}</strong>
      </div>
      <div>
        <span>收货人</span>
        <strong>{{ order.receiver.name }} {{ order.receiver.phone }}</strong>
      </div>
      <p>{{ order.receiver.region }} {{ order.receiver.address }}</p>
    </div>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="ship-form"
      @submit.prevent
    >
      <el-form-item label="物流公司" prop="company">
        <el-select v-model="form.company" placeholder="请选择物流公司" class="full-width">
          <el-option
            v-for="company in LOGISTICS_COMPANIES"
            :key="company"
            :label="company"
            :value="company"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="运单号" prop="trackingNo">
        <el-input
          v-model="form.trackingNo"
          placeholder="请输入 6-32 位运单号"
          maxlength="32"
          clearable
          @keyup.enter="handleConfirm"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        确认发货
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { LOGISTICS_COMPANIES } from '@/constants/order'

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
  return {
    company: LOGISTICS_COMPANIES[0],
    trackingNo: ''
  }
}

const form = reactive(createEmptyForm())

const rules = {
  company: [{ required: true, message: '请选择物流公司', trigger: 'change' }],
  trackingNo: [
    { required: true, message: '请输入运单号', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9-]{6,32}$/,
      message: '运单号需为 6-32 位字母、数字或短横线',
      trigger: 'blur'
    }
  ]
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
    company: form.company,
    trackingNo: form.trackingNo.trim()
  })
}
</script>

<style scoped lang="scss">
.ship-summary {
  padding: 12px 14px;
  margin-bottom: 18px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: 10px;

  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 3px 0;

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }

    strong {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--zy-text-primary);
      text-align: right;
    }
  }

  p {
    margin-top: 5px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--zy-text-regular);
  }
}

.ship-form {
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
