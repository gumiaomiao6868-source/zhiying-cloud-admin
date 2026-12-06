<template>
  <section class="chart-card card-panel">
    <header class="chart-card__head">
      <div>
        <h3>销售趋势</h3>
        <p>销售额与订单量的走势对比</p>
      </div>
      <div class="range-switch">
        <button
          v-for="item in ranges"
          :key="item.value"
          type="button"
          :class="{ 'is-active': range === item.value }"
          @click="range = item.value"
        >
          {{ item.label }}
        </button>
      </div>
    </header>

    <div class="chart-legend">
      <span class="legend-item">
        <i class="legend-line legend-line--primary"></i>销售额
      </span>
      <span class="legend-item">
        <i class="legend-line legend-line--secondary"></i>订单量
      </span>
    </div>

    <BaseEChart :option="option" height="300px" />
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import echarts from '@/utils/echarts'
import BaseEChart from '@/components/BaseEChart.vue'
import { getDefaultStatisticsRange } from '@/utils/systemSettings'

const props = defineProps({
  trend: {
    type: Object,
    default: () => ({ week: { dates: [], sales: [], orders: [] }, month: { dates: [], sales: [], orders: [] } })
  }
})

const ranges = [
  { label: '近 7 天', value: 'week' },
  { label: '近 30 天', value: 'month' }
]
const range = ref(getDefaultStatisticsRange())

const active = computed(() => props.trend[range.value] || { dates: [], sales: [], orders: [] })

const option = computed(() => ({
  animationDuration: 600,
  grid: { top: 24, left: 6, right: 10, bottom: 4, containLabel: true },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(15, 30, 61, 0.94)',
    borderWidth: 0,
    padding: [10, 14],
    textStyle: { color: '#e8eefc', fontSize: 12 },
    axisPointer: {
      type: 'line',
      lineStyle: { color: '#c9d6f0', type: 'dashed' }
    },
    formatter: (params) => {
      const [sales, orders] = params
      const lines = [`<div style="font-size:12px;color:#93a1bd;margin-bottom:6px">${sales.axisValue}</div>`]
      if (sales) {
        lines.push(
          `<div style="display:flex;justify-content:space-between;gap:24px">
            <span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#5b8cff;margin-right:6px"></i>销售额</span>
            <strong>¥${Number(sales.value).toLocaleString('zh-CN')}</strong>
          </div>`
        )
      }
      if (orders) {
        lines.push(
          `<div style="display:flex;justify-content:space-between;gap:24px;margin-top:4px">
            <span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#3fa9f5;margin-right:6px"></i>订单量</span>
            <strong>${Number(orders.value).toLocaleString('zh-CN')} 笔</strong>
          </div>`
        )
      }
      return lines.join('')
    }
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: active.value.dates,
    axisLine: { lineStyle: { color: '#e8ecf4' } },
    axisTick: { show: false },
    axisLabel: { color: '#8a94a6', fontSize: 11, margin: 14, hideOverlap: true }
  },
  yAxis: [
    {
      type: 'value',
      splitNumber: 4,
      axisLabel: {
        color: '#8a94a6',
        fontSize: 11,
        formatter: (value) => (value >= 10000 ? `${value / 10000}万` : value)
      },
      splitLine: { lineStyle: { color: '#f0f3f9' } }
    },
    {
      type: 'value',
      show: false,
      splitNumber: 4
    }
  ],
  series: [
    {
      name: '销售额',
      type: 'line',
      smooth: true,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 7,
      data: active.value.sales,
      lineStyle: { width: 2.5, color: '#1f4ed8' },
      itemStyle: { color: '#1f4ed8', borderWidth: 3, borderColor: '#ffffff' },
      emphasis: { focus: 'series', scale: 1.4 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(31, 78, 216, 0.22)' },
          { offset: 1, color: 'rgba(31, 78, 216, 0)' }
        ])
      }
    },
    {
      name: '订单量',
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 6,
      data: active.value.orders,
      lineStyle: { width: 2, color: '#3fa9f5', type: 'dashed' },
      itemStyle: { color: '#3fa9f5', borderWidth: 2, borderColor: '#ffffff' },
      emphasis: { focus: 'series', scale: 1.4 }
    }
  ]
}))
</script>

<style scoped lang="scss">
.chart-card {
  padding: 20px 22px 14px;
  min-width: 0;
}

.chart-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  h3 {
    font-size: 15px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 5px;
    font-size: 12px;
    color: var(--zy-text-secondary);
  }
}

.range-switch {
  display: flex;
  padding: 3px;
  background: #f4f6fb;
  border-radius: 9px;
  flex-shrink: 0;

  button {
    padding: 6px 13px;
    border: none;
    border-radius: 7px;
    background: transparent;
    font-size: 12px;
    color: var(--zy-text-secondary);
    cursor: pointer;
    transition:
      color 0.2s ease,
      background 0.2s ease,
      box-shadow 0.2s ease;
    white-space: nowrap;

    &:hover {
      color: var(--zy-primary);
    }

    &.is-active {
      color: var(--zy-primary);
      font-weight: 500;
      background: #ffffff;
      box-shadow: 0 2px 8px rgba(20, 40, 90, 0.1);
    }
  }
}

.chart-legend {
  display: flex;
  gap: 20px;
  margin: 18px 0 4px;
  padding-left: 4px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--zy-text-regular);
}

.legend-line {
  width: 16px;
  height: 3px;
  border-radius: 2px;

  &--primary {
    background: #1f4ed8;
  }

  &--secondary {
    background: repeating-linear-gradient(
      90deg,
      #3fa9f5 0 4px,
      transparent 4px 7px
    );
  }
}

@media (max-width: 576px) {
  .chart-card {
    padding: 16px 14px 10px;
  }

  .chart-card__head {
    flex-direction: column;
  }
}
</style>
