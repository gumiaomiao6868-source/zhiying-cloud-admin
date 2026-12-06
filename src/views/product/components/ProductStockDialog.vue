<template>
  <el-dialog
    v-model="visible"
    title="库存调整"
    width="min(480px, calc(100vw - 32px))"
    align-center
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <div v-if="product" class="stock-dialog">
      <div class="stock-product">
        <ProductImage :src="product.image" :alt="product.name" :size="56" :radius="10" />
        <div class="stock-product__meta">
          <strong>{{ product.name }}</strong>
          <span>{{ product.code }} · 当前库存 {{ product.stock }} 件</span>
        </div>
      </div>

      <el-form label-position="top" class="stock-form" @submit.prevent>
        <el-form-item label="调整后库存" :error="errorText">
          <el-input-number
            v-model="stock"
            class="full-width"
            :min="0"
            :max="999999"
            :precision="0"
            :step="1"
            controls-position="right"
            @change="validate"
          />
        </el-form-item>
      </el-form>

      <div class="quick-actions">
        <span>快速补货</span>
        <el-button-group>
          <el-button size="small" @click="addStock(10)">+10</el-button>
          <el-button size="small" @click="addStock(50)">+50</el-button>
          <el-button size="small" @click="addStock(100)">+100</el-button>
        </el-button-group>
      </div>

      <el-alert
        v-if="stockState.key === 'out'"
        class="stock-alert"
        type="error"
        :closable="false"
        show-icon
        title="库存为 0，保存后商品将显示为缺货状态"
      />
      <el-alert
        v-else-if="stockState.key === 'low'"
        class="stock-alert"
        type="warning"
        :closable="false"
        show-icon
        :title="`库存低于预警阈值（≤ ${threshold} 件），请及时补货`"
      />
    </div>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        保存库存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { LOW_STOCK_THRESHOLD, getStockState } from '@/constants/product'
import ProductImage from './ProductImage.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  product: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
  threshold: { type: Number, default: LOW_STOCK_THRESHOLD }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const stock = ref(0)
const errorText = ref('')

const stockState = computed(() =>
  getStockState(Number(stock.value) || 0, props.threshold)
)

function resetState() {
  stock.value = Number(props.product?.stock) || 0
  errorText.value = ''
}

function validate() {
  const value = Number(stock.value)
  if (stock.value === null || stock.value === undefined || stock.value === '') {
    errorText.value = '请输入调整后的库存数量'
    return false
  }
  if (!Number.isInteger(value) || value < 0) {
    errorText.value = '库存必须为大于等于 0 的整数'
    return false
  }
  errorText.value = ''
  return true
}

function addStock(amount) {
  stock.value = (Number(stock.value) || 0) + amount
  validate()
}

function handleConfirm() {
  if (props.submitting || !validate()) return
  emit('submit', Number(stock.value))
}

function handleClosed() {
  resetState()
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) resetState()
  }
)
</script>

<style scoped lang="scss">
.stock-dialog {
  padding-top: 2px;
}

.stock-product {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #f8faff;
  border: 1px solid #edf1f9;
  border-radius: var(--zy-radius-md);

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;

    strong {
      overflow: hidden;
      font-size: 13.5px;
      font-weight: 500;
      color: var(--zy-text-primary);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    span {
      font-size: 12px;
      color: var(--zy-text-secondary);
    }
  }
}

.stock-form {
  margin-top: 18px;

  :deep(.el-form-item__label) {
    padding-bottom: 6px;
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 0;
  }

  :deep(.el-input-number .el-input__inner) {
    text-align: left;
  }
}

.full-width {
  width: 100%;
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;

  span {
    font-size: 12px;
    color: var(--zy-text-secondary);
  }
}

.stock-alert {
  margin-top: 14px;
}
</style>
