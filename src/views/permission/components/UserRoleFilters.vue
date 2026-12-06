<template>
  <section class="filter-panel card-panel">
    <el-form class="filter-form" :inline="true" @submit.prevent>
      <el-form-item label="用户姓名">
        <el-input
          v-model="form.name"
          class="filter-input"
          placeholder="请输入用户姓名"
          clearable
          @keyup.enter="submit"
          @clear="submit"
        >
          <template #prefix>
            <el-icon><User /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="登录账号">
        <el-input
          v-model="form.account"
          class="filter-input"
          placeholder="请输入登录账号"
          clearable
          @keyup.enter="submit"
          @clear="submit"
        >
          <template #prefix>
            <el-icon><Key /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="所属角色">
        <el-select
          v-model="form.roleId"
          class="filter-select"
          placeholder="全部角色"
          @change="submit"
        >
          <el-option label="全部角色" value="" />
          <el-option
            v-for="role in roleOptions"
            :key="role.id"
            :label="role.status === ROLE_STATUS.ENABLED ? role.name : `${role.name}（已禁用）`"
            :value="role.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="用户状态">
        <el-select
          v-model="form.status"
          class="filter-select is-short"
          placeholder="全部状态"
          @change="submit"
        >
          <el-option label="全部" value="" />
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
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
</template>

<script setup>
import { reactive, watch } from 'vue'
import { ROLE_STATUS } from '@/constants/permission'

const props = defineProps({
  filters: {
    type: Object,
    default: () => ({ name: '', account: '', roleId: '', status: '' })
  },
  roleOptions: { type: Array, default: () => [] }
})

const emit = defineEmits(['search', 'reset'])

function createEmptyFilters() {
  return { name: '', account: '', roleId: '', status: '' }
}

const form = reactive(createEmptyFilters())

watch(
  () => props.filters,
  (value) => {
    Object.assign(form, createEmptyFilters(), value || {})
  },
  { deep: true, immediate: true }
)

function submit() {
  emit('search', {
    name: form.name.trim(),
    account: form.account.trim(),
    roleId: form.roleId,
    status: form.status
  })
}

function reset() {
  Object.assign(form, createEmptyFilters())
  emit('reset')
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
    width: 190px;
  }

  .filter-select {
    width: 170px;

    &.is-short {
      width: 132px;
    }
  }

  .filter-actions {
    margin-right: 0;
  }
}

@media (max-width: 1200px) {
  .filter-form .filter-input {
    width: 160px;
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
</style>
