<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑商品' : '新增商品'"
    width="min(720px, calc(100vw - 32px))"
    align-center
    class="product-form-dialog"
    :close-on-click-modal="false"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="product-form"
      @submit.prevent
    >
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12">
          <el-form-item label="商品名称" prop="name">
            <el-input
              v-model="form.name"
              placeholder="请输入商品名称"
              maxlength="50"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="商品编号" prop="code">
            <el-input
              v-model="form.code"
              placeholder="4-20 位字母、数字或短横线"
              maxlength="20"
              autocomplete="off"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="isEdit ? 8 : 12">
          <el-form-item label="商品分类" prop="category">
            <el-select
              v-model="form.category"
              placeholder="请选择商品分类"
              class="full-width"
            >
              <el-option
                v-for="category in PRODUCT_CATEGORIES"
                :key="category"
                :label="category"
                :value="category"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="isEdit ? 8 : 12">
          <el-form-item label="商品状态" prop="status">
            <el-radio-group
              v-model="form.status"
              class="status-group"
              :disabled="!canEditStatus"
            >
              <el-radio
                v-for="option in PRODUCT_STATUS_OPTIONS"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </el-radio>
            </el-radio-group>
            <p v-if="isEdit && !canEditStatus" class="field-hint">
              当前账号没有调整商品状态的权限。
            </p>
          </el-form-item>
        </el-col>

        <el-col v-if="isEdit" :xs="24" :sm="8">
          <el-form-item label="商品 ID">
            <el-input :model-value="form.id" disabled />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="8">
          <el-form-item label="商品售价" prop="price">
            <el-input-number
              v-model="form.price"
              class="full-width"
              :min="0"
              :max="999999"
              :precision="2"
              :step="10"
              controls-position="right"
              placeholder="请输入售价"
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="8">
          <el-form-item label="商品原价" prop="originalPrice">
            <el-input-number
              v-model="form.originalPrice"
              class="full-width"
              :min="0"
              :max="999999"
              :precision="2"
              :step="10"
              controls-position="right"
              placeholder="请输入原价"
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="8">
          <el-form-item label="商品库存" prop="stock">
            <el-input-number
              v-model="form.stock"
              class="full-width"
              :min="0"
              :max="999999"
              :precision="0"
              :step="1"
              controls-position="right"
              placeholder="请输入库存"
              :disabled="!canEditStock"
            />
            <p v-if="isEdit && !canEditStock" class="field-hint">
              当前账号没有调整库存的权限。
            </p>
          </el-form-item>
        </el-col>

        <el-col :xs="24">
          <el-form-item label="商品主图" prop="image">
            <div class="image-field">
              <div class="image-field__preview">
                <ProductImage v-if="form.image" :src="form.image" :size="132" :radius="12" />
                <div v-else class="image-field__empty">
                  <el-icon :size="26"><Picture /></el-icon>
                  <span>暂无图片</span>
                </div>
              </div>

              <div class="image-field__meta">
                <div class="image-field__actions">
                  <el-upload
                    ref="uploadRef"
                    :auto-upload="false"
                    :show-file-list="false"
                    accept="image/*"
                    :on-change="handleFileChange"
                  >
                    <el-button type="primary" plain :loading="uploading">
                      <el-icon><UploadFilled /></el-icon>
                      <span>{{ form.image ? '重新上传' : '上传图片' }}</span>
                    </el-button>
                  </el-upload>

                  <el-button v-if="form.image" link type="danger" @click="removeImage">
                    移除图片
                  </el-button>
                </div>
                <p>支持 JPG、PNG、WebP 等常见格式，单张不超过 5MB，上传后自动压缩。</p>
              </div>
            </div>
          </el-form-item>
        </el-col>

        <el-col :xs="24">
          <el-form-item label="商品描述" prop="description">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              maxlength="200"
              show-word-limit
              placeholder="请输入商品卖点、规格或使用说明（选填）"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button :disabled="submitting" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleConfirm">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { checkProductCode } from '@/api/product'
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUS,
  PRODUCT_STATUS_OPTIONS
} from '@/constants/product'
import { hasPermission } from '@/utils/permission'
import { compressImage, validateImageFile } from '../image'
import ProductImage from './ProductImage.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  product: { type: Object, default: null },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isEdit = computed(() => Boolean(props.product?.id))
const canEditStock = computed(() => !isEdit.value || hasPermission('product:stock'))
const canEditStatus = computed(() => !isEdit.value || hasPermission('product:status'))
const formRef = ref()
const uploadRef = ref()
const uploading = ref(false)

function createEmptyForm() {
  return {
    id: '',
    name: '',
    code: '',
    category: '',
    image: '',
    price: null,
    originalPrice: null,
    stock: 0,
    description: '',
    status: PRODUCT_STATUS.ON_SALE
  }
}

const form = reactive(createEmptyForm())

function positivePriceRule(label) {
  return (rule, value, callback) => {
    if (value === null || value === undefined || value === '') {
      callback(new Error(`请输入${label}`))
      return
    }
    const amount = Number(value)
    if (!Number.isFinite(amount) || amount <= 0) {
      callback(new Error(`${label}必须大于 0`))
      return
    }
    callback()
  }
}

async function validateCode(rule, value, callback) {
  const code = String(value || '').trim()
  if (!code) {
    callback()
    return
  }
  try {
    const result = await checkProductCode({
      code,
      excludeId: form.id || undefined
    })
    if (result.available) {
      callback()
    } else {
      callback(new Error('该商品编号已存在，请更换'))
    }
  } catch {
    callback(new Error('商品编号校验失败，请稍后重试'))
  }
}

const rules = computed(() => ({
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '商品名称长度为 2-50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入商品编号', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9-]{4,20}$/,
      message: '商品编号需为 4-20 位字母、数字或短横线',
      trigger: 'blur'
    },
    { validator: validateCode, trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  image: [{ required: true, message: '请上传商品主图', trigger: 'change' }],
  price: [{ required: true, validator: positivePriceRule('商品售价'), trigger: 'blur' }],
  originalPrice: [
    { required: true, validator: positivePriceRule('商品原价'), trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入商品库存', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === '') {
          callback(new Error('请输入商品库存'))
          return
        }
        const stock = Number(value)
        if (!Number.isInteger(stock) || stock < 0) {
          callback(new Error('商品库存必须为大于等于 0 的整数'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  status: [{ required: true, message: '请选择商品状态', trigger: 'change' }],
  description: [{ max: 200, message: '商品描述不能超过 200 个字符', trigger: 'blur' }]
}))

function fillForm() {
  Object.assign(form, createEmptyForm())
  if (props.product) {
    Object.assign(form, {
      id: props.product.id,
      name: props.product.name,
      code: props.product.code,
      category: props.product.category,
      image: props.product.image,
      price: props.product.price,
      originalPrice: props.product.originalPrice,
      stock: props.product.stock,
      description: props.product.description || '',
      status: props.product.status
    })
  }
  nextTick(() => formRef.value?.clearValidate())
}

function handleClosed() {
  Object.assign(form, createEmptyForm())
  formRef.value?.clearValidate()
}

async function handleFileChange(uploadFile) {
  const file = uploadFile?.raw
  const error = validateImageFile(file)
  if (error) {
    ElMessage.error(error)
    uploadRef.value?.clearFiles()
    return
  }

  uploading.value = true
  try {
    form.image = await compressImage(file)
    await nextTick()
    formRef.value?.validateField('image').catch(() => {})
  } catch (err) {
    ElMessage.error(err.message || '图片处理失败，请重试')
  } finally {
    uploading.value = false
    uploadRef.value?.clearFiles()
  }
}

function removeImage() {
  form.image = ''
  formRef.value?.clearValidate('image')
}

async function handleConfirm() {
  if (!formRef.value || props.submitting || uploading.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  emit('submit', {
    name: form.name.trim(),
    code: form.code.trim(),
    category: form.category,
    image: form.image,
    price: Number(form.price),
    originalPrice: Number(form.originalPrice),
    stock: Number(form.stock),
    description: form.description.trim(),
    status: form.status
  })
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fillForm()
  }
)
</script>

<style scoped lang="scss">
.product-form {
  padding-top: 2px;

  :deep(.el-form-item__label) {
    padding-bottom: 6px;
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input-number .el-input__inner) {
    text-align: left;
  }
}

.full-width {
  width: 100%;
}

.status-group {
  display: flex;
  align-items: center;
  height: 32px;

  :deep(.el-radio) {
    margin-right: 20px;
  }
}

.field-hint {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--zy-text-placeholder);
}

.image-field {
  display: flex;
  align-items: center;
  gap: 18px;
  width: 100%;
  padding: 14px 16px;
  background: #fafbfe;
  border: 1px dashed #dbe3f2;
  border-radius: var(--zy-radius-md);
}

.image-field__preview {
  flex-shrink: 0;
}

.image-field__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 132px;
  height: 132px;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  background: #f2f5fb;
  border-radius: 12px;
}

.image-field__meta {
  min-width: 0;

  p {
    margin-top: 10px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--zy-text-placeholder);
  }
}

.image-field__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

:global(.product-form-dialog .el-dialog__body) {
  max-height: 68vh;
  overflow-x: hidden;
  overflow-y: auto;
}

@media (max-width: 576px) {
  .product-form :deep(.el-form-item) {
    margin-bottom: 14px;
  }

  .image-field {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
