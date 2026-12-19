<template>
  <div class="page-container dashboard">
    <PageHeader
      :title="`${greeting}，${userName}`"
      :subtitle="`${dateLabel} · 平台核心经营数据概览`"
    >
      <template #actions>
        <span class="sync-state">
          <i></i>
          {{ lastUpdated ? `${lastUpdated} 已同步` : '等待同步' }}
        </span>
        <el-button :loading="loading" @click="refresh">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </template>
    </PageHeader>

    <div v-loading="loading" element-loading-text="正在加载经营数据…" class="dashboard__body">
      <div class="stats-grid">
        <template v-if="overview">
          <StatCard
            v-for="stat in overview.stats"
            :key="stat.key"
            :title="stat.title"
            :value="stat.value"
            :prefix="stat.key === 'sales' ? '¥' : ''"
            :icon="stat.icon"
            :color="stat.color"
            :trend="stat.trend"
            :trend-label="stat.trendLabel"
            :spark="stat.spark"
          />
        </template>
        <template v-else>
          <div v-for="n in 4" :key="n" class="stat-skeleton card-panel">
            <el-skeleton animated :rows="3" />
          </div>
        </template>
      </div>

      <div class="charts-grid">
        <SalesTrendCard v-if="overview" :trend="overview.salesTrend" />
        <div v-else class="chart-skeleton card-panel">
          <el-skeleton animated :rows="6" />
        </div>
        <OrderStatusCard v-if="overview" :data="overview.orderStatus" />
        <div v-else class="chart-skeleton card-panel">
          <el-skeleton animated :rows="6" />
        </div>
      </div>

      <HotProducts v-if="overview" :products="overview.hotProducts" />
      <div v-else class="chart-skeleton card-panel">
        <el-skeleton animated :rows="5" />
      </div>

      <p class="dashboard__note">
        当前看板由本地模拟用户、商品与订单数据聚合计算，清理浏览器数据后将恢复初始演示数据。
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import SalesTrendCard from './components/SalesTrendCard.vue'
import OrderStatusCard from './components/OrderStatusCard.vue'
import HotProducts from './components/HotProducts.vue'
import { getDashboardOverview } from '@/api/dashboard'
import { getUserInfo } from '@/utils/auth'
import { getGreeting, getWeekdayLabel, formatDate } from '@/utils/format'

const overview = ref(null)
const loading = ref(false)
const lastUpdated = ref('')

const user = getUserInfo()
const userName = user?.name || '管理员'
const greeting = getGreeting()
const dateLabel = computed(() => `${formatDate()} ${getWeekdayLabel()}`)

function timeLabel(date = new Date()) {
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
}

async function fetchData(silent = false) {
  loading.value = true
  try {
    overview.value = await getDashboardOverview()
    lastUpdated.value = timeLabel()
    if (silent) ElMessage.success('经营数据已更新')
  } catch {
    // 错误提示由 axios 响应拦截器统一处理
  } finally {
    loading.value = false
  }
}

function refresh() {
  fetchData(true)
}

onMounted(() => fetchData())
</script>

<style scoped lang="scss">
.dashboard__body {
  min-height: 320px;
}

.sync-state {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--zy-text-secondary);
  white-space: nowrap;

  i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #2ecc8f;
    box-shadow: 0 0 0 3px rgba(46, 204, 143, 0.14);
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.stat-skeleton,
.chart-skeleton {
  padding: 22px;
  min-height: 150px;
}

.charts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
  gap: 18px;
  margin-top: 18px;
}

.charts-grid > .chart-skeleton {
  min-height: 360px;
}

.dashboard__note {
  margin-top: 18px;
  font-size: 12px;
  text-align: center;
  color: var(--zy-text-placeholder);
}

@media (max-width: 1280px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1100px) {
  .charts-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 576px) {
  .stats-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .charts-grid {
    gap: 14px;
    margin-top: 14px;
  }
}
</style>
