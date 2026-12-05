<template>
  <div class="page-container">
    <PageHeader title="系统设置" subtitle="维护平台基础参数与安全策略">
      <template #actions>
        <el-tag type="info" effect="plain" round>第二阶段规划</el-tag>
      </template>
    </PageHeader>

    <ModulePlaceholder
      icon="Setting"
      title="系统设置模块"
      description="系统设置将集中管理平台的基础信息、通知渠道与安全策略，为管理员提供统一、可控的配置入口。"
      :features="features"
    />
  </div>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import ModulePlaceholder from '@/components/ModulePlaceholder.vue'

const features = [
  '平台基础信息与品牌配置',
  '消息通知渠道与模板管理',
  '登录安全策略与密码规则',
  '系统操作日志与数据备份'
]
</script>
