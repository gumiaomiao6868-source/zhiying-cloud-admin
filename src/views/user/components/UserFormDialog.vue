<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑用户' : '新增用户'"
    width="min(560px, calc(100vw - 32px))"
    align-center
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
      class="user-form"
      @submit.prevent
    >
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12">
          <el-form-item label="用户姓名" prop="name">
            <el-input
              v-model="form.name"
              placeholder="请输入用户姓名"
              maxlength="20"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12">
          <el-form-item label="用户账号" prop="account">
            <el-input
              v-model="form.account"
              placeholder="字母开头，3-20 位"
              maxlength="20"
              autocomplete="off"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="手机号" prop="phone">
            <el-input
              v-model="form.phone"
              placeholder="请输入 11 位手机号"
              maxlength="11"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :sm="12">
          <el-form-item label="邮箱" prop="email">
            <el-input
              v-model="form.email"
              placeholder="请输入常用邮箱"
              maxlength="60"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col v-if="isEdit" :xs="24" :sm="12">
          <el-form-item label="用户 ID">
            <el-input :model-value="form.id" disabled />
          </el-form-item>
        </el-col>
        <el-col v-else :xs="24" :sm="12">
          <el-form-item label="初始密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="6-20 位字符"
              maxlength="20"
              show-password
              autocomplete="new-password"
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12">
          <el-form-item label="用户状态" prop="status">
            <el-radio-group v-model="form.status" class="status-group">
              <el-radio value="enabled">启用</el-radio>
              <el-radio value="disabled">禁用</el-radio>
            </el-radio-group>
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

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null },
  submitting: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isEdit = computed(() => Boolean(props.user?.id))
const formRef = ref()

function createEmptyForm() {
  return {
    id: '',
    name: '',
    account: '',
    phone: '',
    email: '',
    password: '',
    status: 'enabled'
  }
}

const form = reactive(createEmptyForm())

const rules = computed(() => ({
  name: [
    { required: true, message: '请输入用户姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度为 2-20 个字符', trigger: 'blur' }
  ],
  account: [
    { required: true, message: '请输入用户账号', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/,
      message: '账号需以字母开头，由 3-20 位字母、数字或下划线组成',
      trigger: 'blur'
    }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的 11 位手机号',
      trigger: 'blur'
    }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    {
      type: 'email',
      message: '请输入正确的邮箱地址',
      trigger: ['blur', 'change']
    }
  ],
  password: isEdit.value
    ? []
    : [
        { required: true, message: '请输入初始密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度为 6-20 个字符', trigger: 'blur' }
      ],
  status: [{ required: true, message: '请选择用户状态', trigger: 'change' }]
}))

function fillForm() {
  Object.assign(form, createEmptyForm())
  if (props.user) {
    Object.assign(form, {
      id: props.user.id,
      name: props.user.name,
      account: props.user.account,
      phone: props.user.phone,
      email: props.user.email,
      status: props.user.status
    })
  }
  nextTick(() => formRef.value?.clearValidate())
}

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

  const payload = {
    name: form.name.trim(),
    account: form.account.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    status: form.status
  }
  if (!isEdit.value) {
    payload.password = form.password
  }
  emit('submit', payload)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) fillForm()
  }
)
</script>

<style scoped lang="scss">
.user-form {
  padding-top: 2px;

  :deep(.el-form-item__label) {
    padding-bottom: 6px;
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}

.status-group {
  height: 32px;
  display: flex;
  align-items: center;

  :deep(.el-radio) {
    margin-right: 20px;
  }
}

@media (max-width: 576px) {
  .user-form :deep(.el-form-item) {
    margin-bottom: 14px;
  }
}
</style>
