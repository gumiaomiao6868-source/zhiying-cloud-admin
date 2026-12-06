<template>
  <section class="filter-panel card-panel">
    <el-form class="filter-form" :inline="true" @submit.prevent>
      <el-form-item label="订单搜索">
        <el-input
          v-model="form.keyword"
          class="filter-keyword"
          placeholder="订单号 / 用户姓名 / 手机号 / 商品"
          clearable
          @keyup.enter="submit"
          @clear="submit"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="订单状态">
        <el-select
          v-model="form.status"
          class="filter-select"
          placeholder="全部状态"
          @change="submit"
        >
          <el-option label="全部状态" value="" />
          <el-option
            v-for="option in ORDER_STATUS_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="下单时间">
        <el-date-picker
          v-model="dateRange"
          class="filter-date"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          unlink-panels
          @change="submit"
        />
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
import { reactive, ref, watch } from 'vue'
import { ORDER_STATUS_OPTIONS } from '@/constants/order'

const props = defineProps({
  filters: {
    type: Object,
    default: () => ({ keyword: '', status: '', startDate: '', endDate: '' })
  }
})

const emit = defineEmits(['search', 'reset'])

function createEmptyFilters() {
  return { keyword: '', status: '', startDate: '', endDate: '' }
}

const form = reactive(createEmptyFilters())
const dateRange = ref([])

watch(
  () => props.filters,
  (value) => {
    Object.assign(form, createEmptyFilters(), value || {})
    dateRange.value =
      form.startDate && form.endDate ? [form.startDate, form.endDate] : []
  },
  { deep: true, immediate: true }
)

function submit() {
  emit('search', {
    keyword: form.keyword.trim(),
    status: form.status,
    startDate: dateRange.value?.[0] || '',
    endDate: dateRange.value?.[1] || ''
  })
}

function reset() {
  Object.assign(form, createEmptyFilters())
  dateRange.value = []
  emit('reset')
}
</script>

<style scoped lang="scss">
.filter-panel {
  padding: 20px 20px 4px;
  margin: 18px 0;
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

  .filter-keyword {
    width: 260px;
  }

  .filter-select {
    width: 150px;
  }

  .filter-date {
    width: 250px !important;
  }

  .filter-actions {
    margin-right: 0;
  }
}

@media (max-width: 768px) {
  .filter-panel {
    padding: 16px 16px 2px;
    margin: 14px 0;
  }

  .filter-form {
    :deep(.el-form-item) {
      display: flex;
      width: 100%;
      margin-right: 0;
    }

    :deep(.el-form-item__content) {
      flex: 1;
      min-width: 0;
    }

    .filter-keyword,
    .filter-select,
    .filter-date {
      width: 100% !important;
    }
  }
}
</style>
