<template>
  <header class="navbar">
    <div class="navbar__left">
      <button
        class="icon-btn"
        type="button"
        aria-label="折叠侧边栏"
        @click="$emit('toggle-sidebar')"
      >
        <el-icon :size="19">
          <Expand v-if="collapsed" />
          <Fold v-else />
        </el-icon>
      </button>
      <Breadcrumb class="navbar__breadcrumb" />
    </div>

    <div class="navbar__right">
      <el-tooltip :content="isFullscreen ? '退出全屏' : '全屏显示'" placement="bottom">
        <button class="icon-btn" type="button" aria-label="全屏" @click="toggleFullscreen">
          <el-icon :size="18">
            <ScaleToOriginal v-if="isFullscreen" />
            <FullScreen v-else />
          </el-icon>
        </button>
      </el-tooltip>

      <el-popover placement="bottom-end" :width="330" trigger="click" popper-class="notice-popover">
        <template #reference>
          <button class="icon-btn notice-btn" type="button" aria-label="消息通知">
            <el-icon :size="18"><Bell /></el-icon>
            <span v-if="unreadCount > 0" class="notice-dot"></span>
          </button>
        </template>

        <div class="notice-panel">
          <div class="notice-panel__head">
            <strong>消息通知</strong>
            <button
              v-if="unreadCount > 0"
              class="notice-read-all"
              type="button"
              @click="markAllRead"
            >
              全部已读
            </button>
          </div>
          <ul class="notice-list">
            <li
              v-for="notice in notices"
              :key="notice.id"
              class="notice-item"
              :class="{ 'is-read': notice.read }"
            >
              <span class="notice-item__icon" :class="`is-${notice.type}`">
                <el-icon :size="15"><component :is="notice.icon" /></el-icon>
              </span>
              <div class="notice-item__body">
                <p>{{ notice.title }}</p>
                <span>{{ notice.time }}</span>
              </div>
            </li>
          </ul>
        </div>
      </el-popover>

      <span class="navbar__divider"></span>

      <el-dropdown trigger="click" @command="handleCommand">
        <div class="user-trigger">
          <el-avatar :size="34" class="user-avatar">{{ avatarText }}</el-avatar>
          <div class="user-meta">
            <strong>{{ user.name }}</strong>
            <span>{{ user.role }}</span>
          </div>
          <el-icon class="user-arrow" :size="13"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="system">
              <el-icon><Setting /></el-icon>系统设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import Breadcrumb from './Breadcrumb.vue'
import { logout as logoutRequest } from '@/api/auth'
import { clearAuth, getUserInfo } from '@/utils/auth'
import { useTabs } from '@/composables/useTabs'
import { useRbacRevision } from '@/composables/useRbacRevision'

defineProps({
  collapsed: { type: Boolean, default: false }
})
defineEmits(['toggle-sidebar'])

const router = useRouter()
const { resetTabs } = useTabs()
const rbacRevision = useRbacRevision()

const user = computed(() => {
  rbacRevision.value
  return (
    getUserInfo() || {
      name: '林知远',
      role: '超级管理员'
    }
  )
})

const avatarText = computed(() => user.value.name?.slice(0, 1) || '管')

const notices = reactive([
  {
    id: 1,
    title: '系统将于 12 月 8 日 02:00 进行例行维护',
    time: '10 分钟前',
    icon: 'Warning',
    type: 'warning',
    read: false
  },
  {
    id: 2,
    title: '12 月销售数据报表已生成，可前往查看',
    time: '1 小时前',
    icon: 'Document',
    type: 'primary',
    read: false
  },
  {
    id: 3,
    title: '共 3 笔订单超过 24 小时未发货，请及时处理',
    time: '昨天 18:32',
    icon: 'Tickets',
    type: 'danger',
    read: false
  }
])

const unreadCount = computed(() => notices.filter((item) => !item.read).length)

function markAllRead() {
  notices.forEach((item) => {
    item.read = true
  })
}

const isFullscreen = ref(false)

function syncFullscreen() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.()
  } else {
    document.documentElement.requestFullscreen?.()
  }
}

onMounted(() => document.addEventListener('fullscreenchange', syncFullscreen))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen))

function handleCommand(command) {
  if (command === 'system') {
    router.push('/system')
    return
  }
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出当前账号吗？', '退出登录', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        try {
          await logoutRequest()
        } catch {
          // 日志写入失败不影响退出登录
        }
        clearAuth()
        resetTabs()
        ElMessage.success('已安全退出')
        router.push('/login')
      })
      .catch(() => {})
  }
}
</script>

<style scoped lang="scss">
.navbar {
  position: sticky;
  top: 0;
  z-index: 900;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--zy-navbar-height);
  padding: 0 24px 0 16px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--zy-border-light);
}

.navbar__left,
.navbar__right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.navbar__breadcrumb {
  margin-left: 8px;
}

.icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--zy-text-regular);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;

  &:hover {
    color: var(--zy-primary);
    background: var(--zy-bg-hover);
  }
}

.notice-btn .notice-dot {
  position: absolute;
  top: 9px;
  right: 10px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--zy-danger);
  box-shadow: 0 0 0 2px #ffffff;
}

.navbar__divider {
  width: 1px;
  height: 22px;
  margin: 0 8px;
  background: var(--zy-border);
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 8px 5px 5px;
  border-radius: 12px;
  cursor: pointer;
  outline: none;
  transition: background 0.2s ease;

  &:hover {
    background: var(--zy-bg-hover);
  }
}

.user-avatar {
  background: linear-gradient(135deg, #4c7bff, #1f4ed8);
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;

  strong {
    font-size: 13px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  span {
    margin-top: 2px;
    font-size: 11px;
    color: var(--zy-text-secondary);
  }
}

.user-arrow {
  margin-left: 2px;
  color: var(--zy-text-placeholder);
}

.notice-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 12px;
  border-bottom: 1px solid var(--zy-border-light);

  strong {
    font-size: 14px;
    color: var(--zy-text-primary);
  }
}

.notice-read-all {
  border: none;
  background: none;
  font-size: 12px;
  color: var(--zy-primary);
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.notice-list {
  padding-top: 6px;
}

.notice-item {
  display: flex;
  gap: 12px;
  padding: 11px 4px;
  border-radius: 8px;

  & + .notice-item {
    border-top: 1px solid var(--zy-border-light);
  }

  &.is-read {
    opacity: 0.55;
  }
}

.notice-item__icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 9px;

  &.is-warning {
    color: #b45309;
    background: #fff7e6;
  }

  &.is-primary {
    color: var(--zy-primary);
    background: var(--zy-primary-soft);
  }

  &.is-danger {
    color: #dc2626;
    background: #fef2f2;
  }

  &.is-success {
    color: #15803d;
    background: #ecfdf3;
  }
}

.notice-item__body {
  p {
    font-size: 13px;
    line-height: 1.5;
    color: var(--zy-text-primary);
  }

  span {
    display: block;
    margin-top: 4px;
    font-size: 11px;
    color: var(--zy-text-placeholder);
  }
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 14px;
  }

  .navbar__breadcrumb,
  .user-meta {
    display: none;
  }

  .navbar__divider {
    margin: 0 4px;
  }
}
</style>
