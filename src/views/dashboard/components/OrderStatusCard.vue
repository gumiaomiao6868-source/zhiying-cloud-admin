<template>
  <section class="chart-card card-panel">
    <header class="chart-card__head">
      <div>
        <h3>订单统计</h3>
        <p>近 30 天订单状态分布</p>
      </div>
      <span class="head-badge">占比</span>
    </header>

    <BaseEChart :option="option" height="300px" />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import BaseEChart from '@/components/BaseEChart.vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const total = computed(() => props.data.reduce((sum, item) => sum + item.value, 0))

const option = computed(() => ({
  animationDuration: 700,
  title: {
    text: total.value.toLocaleString('zh-CN'),
    subtext: '订单总量',
    left: 'center',
    top: '32%',
    itemGap: 6,
    textStyle: {
      fontSize: 26,
      fontWeight: 700,
      color: '#1b2437',
      fontFamily: 'Inter, PingFang SC, Microsoft YaHei, sans-serif'
    },
    subtextStyle: {
      fontSize: 12,
      color: '#8a94a6'
    }
  },
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(15, 30, 61, 0.94)',
    borderWidth: 0,
    padding: [9, 13],
    textStyle: { color: '#e8eefc', fontSize: 12 },
    formatter: '{b}<br/>订单 {c} 笔 · 占比 {d}%'
  },
  legend: {
    bottom: 0,
    left: 'center',
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 14,
    textStyle: { color: '#5a6478', fontSize: 12 }
  },
  series: [
    {
      name: '订单状态',
      type: 'pie',
      radius: ['58%', '76%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderColor: '#ffffff',
        borderWidth: 3,
        borderRadius: 7
      },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 5,
        itemStyle: { shadowBlur: 18, shadowColor: 'rgba(15, 30, 61, 0.18)' }
      },
      data: props.data.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color }
      }))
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
  gap: 12px;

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

.head-badge {
  padding: 4px 10px;
  font-size: 11px;
  color: var(--zy-text-secondary);
  background: #f4f6fb;
  border-radius: 999px;
  flex-shrink: 0;
}

@media (max-width: 576px) {
  .chart-card {
    padding: 16px 14px 10px;
  }
}
</style>
