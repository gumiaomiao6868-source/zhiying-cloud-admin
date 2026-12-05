<template>
  <div class="page-container">
    <PageHeader title="权限管理" subtitle="配置角色权限与数据访问范围">
      <template #actions>
        <el-tag type="info" effect="plain" round>第二阶段规划</el-tag>
      </template>
    </PageHeader>

    <ModulePlaceholder
      icon="Lock"
      title="权限管理模块"
      description="权限管理将基于角色控制菜单与操作权限，并支持按部门配置数据访问范围，确保平台数据在组织内的安全流转。"
      :features="features"
    />
  </div>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import ModulePlaceholder from '@/components/ModulePlaceholder.vue'

const features = [
  '角色创建、编辑与成员分配',
  '菜单权限与按钮级操作权限配置',
  '部门数据权限范围控制',
  '权限变更与操作审计日志'
]
</script>
