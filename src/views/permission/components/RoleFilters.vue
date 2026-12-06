<template>
  <section class="filter-panel card-panel">
    <el-form class="filter-form" :inline="true" @submit.prevent>
      <el-form-item label="角色搜索">
        <el-input
          v-model="form.keyword"
          class="filter-input"
          placeholder="角色名称 / 编码 / 描述"
          clearable
          @keyup.enter="submit"
          @clear="submit"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="角色状态">
        <el-select
          v-model="form.status"
          class="filter-select"
          placeholder="全部状态"
          @change="submit"
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="option in ROLE_STATUS_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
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
</template>

<script setup>
import { reactive, watch } from 'vue'
import { ROLE_STATUS_OPTIONS } from '@/constants/permission'

const props = defineProps({
  filters: {
    type: Object,
    default: () => ({ keyword: '', status: '' })
  }
})

const emit = defineEmits(['search', 'reset'])

function createEmptyFilters() {
  return { keyword: '', status: '' }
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
    keyword: form.keyword.trim(),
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
    margin: 0 18px 16px 0;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  .filter-input {
    width: 260px;
  }

  .filter-select {
    width: 150px;
  }

  .filter-actions {
    margin-right: 0;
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
    .filter-select {
      width: 100%;
    }
  }
}
</style>
