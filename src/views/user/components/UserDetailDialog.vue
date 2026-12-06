<template>
  <el-dialog
    v-model="visible"
    title="用户详情"
    width="min(520px, calc(100vw - 32px))"
    align-center
  >
    <div v-if="user" class="user-detail">
      <div class="detail-profile">
        <UserAvatar :name="user.name" :seed="user.id" :size="54" />
        <div class="detail-profile__meta">
          <h4>{{ user.name }}</h4>
          <p>{{ user.account }}</p>
        </div>
        <el-tag
          :type="user.status === 'enabled' ? 'success' : 'info'"
          effect="light"
          round
        >
          {{ user.status === 'enabled' ? '启用' : '禁用' }}
        </el-tag>
      </div>

      <div class="detail-grid">
        <div class="detail-item">
          <span>用户 ID</span>
          <strong>{{ user.id }}</strong>
        </div>
        <div class="detail-item">
          <span>用户账号</span>
          <strong>{{ user.account }}</strong>
        </div>
        <div class="detail-item">
          <span>手机号码</span>
          <strong>{{ user.phone }}</strong>
        </div>
        <div class="detail-item">
          <span>用户邮箱</span>
          <strong>{{ user.email }}</strong>
        </div>
        <div class="detail-item detail-item--full">
          <span>注册时间</span>
          <strong>{{ formatDateTime(user.registeredAt) }}</strong>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button v-permission="'user:edit'" type="primary" @click="emit('edit', user)">编辑</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { formatDateTime } from '@/utils/format'
import UserAvatar from './UserAvatar.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'edit'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})
</script>

<style scoped lang="scss">
.user-detail {
  padding-top: 2px;
}

.detail-profile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: var(--zy-radius-md);
  background: linear-gradient(135deg, #f3f7ff 0%, #f8fafd 100%);
  border: 1px solid #e6edfb;

  &__meta {
    flex: 1;
    min-width: 0;

    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--zy-text-primary);
    }

    p {
      margin-top: 4px;
      font-size: 12px;
      color: var(--zy-text-secondary);
      letter-spacing: 0.2px;
    }
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin-top: 18px;
  overflow: hidden;
  background: var(--zy-border-light);
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: #ffffff;

  span {
    font-size: 12px;
    color: var(--zy-text-secondary);
  }

  strong {
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-primary);
    word-break: break-all;
  }

  &--full {
    grid-column: 1 / -1;
  }
}

@media (max-width: 576px) {
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .detail-item--full {
    grid-column: auto;
  }
}
</style>
