<template>
  <div class="page-container">
    <PageHeader title="商品管理" subtitle="维护商品信息、分类与库存状态">
      <template #actions>
        <el-tag type="info" effect="plain" round>第二阶段规划</el-tag>
      </template>
    </PageHeader>

    <ModulePlaceholder
      icon="Goods"
      title="商品管理模块"
      description="商品管理将覆盖商品从创建、上架到库存预警的完整链路，为运营人员提供清晰的商品资料与销售表现视图。"
      :features="features"
    />
  </div>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import ModulePlaceholder from '@/components/ModulePlaceholder.vue'

const features = [
  '商品列表、分类维护与批量上下架',
  '商品规格、价格与库存管理',
  '库存预警与补货提醒',
  '商品销售表现与转化分析'
]
</script>
