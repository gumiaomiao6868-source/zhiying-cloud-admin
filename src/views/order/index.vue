<template>
  <div class="page-container">
    <PageHeader title="订单管理" subtitle="跟踪订单流转、发货与售后处理">
      <template #actions>
        <el-tag type="info" effect="plain" round>第二阶段规划</el-tag>
      </template>
    </PageHeader>

    <ModulePlaceholder
      icon="Tickets"
      title="订单管理模块"
      description="订单管理将提供订单全流程的查询与处理能力，覆盖支付、发货、退款与售后等关键环节，保障交易履约效率。"
      :features="features"
    />
  </div>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import ModulePlaceholder from '@/components/ModulePlaceholder.vue'

const features = [
  '订单列表、状态筛选与订单详情查看',
  '发货处理与物流信息录入',
  '退款审核与售后工单流转',
  '订单数据导出与对账支持'
]
</script>
