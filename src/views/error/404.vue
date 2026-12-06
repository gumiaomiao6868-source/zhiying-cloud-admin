<template>
  <div class="not-found">
    <div class="not-found__grid"></div>
    <div class="not-found__inner">
      <p class="not-found__code">404</p>
      <h1>页面走丢了</h1>
      <p class="not-found__desc">
        您访问的页面不存在或已被移除，请检查地址是否正确，或返回控制台继续操作。
      </p>
      <div class="not-found__actions">
        <el-button type="primary" size="large" :loading="loggingOut" @click="goHome">
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>
        <el-button size="large" @click="router.back()">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { logout as logoutRequest } from '@/api/auth'
import { clearAuth, getValidSessionUser } from '@/utils/auth'
import { getDefaultRoutePath, hasPermission } from '@/utils/permission'
import { useTabs } from '@/composables/useTabs'

const router = useRouter()
const { resetTabs } = useTabs()
const loggingOut = ref(false)

function getAccessibleHomePath(user) {
  const path = getDefaultRoutePath(user)
  const targetPermission = router.resolve(path).meta?.permission
  if (!targetPermission || hasPermission(targetPermission, user)) return path
  return ''
}

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    try {
      await logoutRequest()
    } catch {
      // 日志写入失败不影响退出登录
    }
    clearAuth()
    resetTabs()
    ElMessage.success('已安全退出')
    router.push('/login')
  } finally {
    loggingOut.value = false
  }
}

async function goHome() {
  const user = getValidSessionUser()
  if (!user) {
    router.push('/login')
    return
  }

  const homePath = getAccessibleHomePath(user)
  if (homePath) {
    router.push(homePath)
    return
  }

  try {
    await ElMessageBox.confirm(
      '当前账号没有任何可访问的业务页面，请退出登录后使用其他账号登录。',
      '无可访问页面',
      {
        confirmButtonText: '退出登录',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
  } catch {
    return
  }

  await handleLogout()
}
</script>

<style scoped lang="scss">
.not-found {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100vh;
  overflow: hidden;
  background: #ffffff;
}

.not-found__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(31, 78, 216, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(31, 78, 216, 0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(50% 50% at 50% 45%, #000 10%, transparent 100%);
}

.not-found__inner {
  position: relative;
  z-index: 1;
  max-width: 480px;
  padding: 0 24px;
  text-align: center;
  animation: float-in 0.6s ease both;

  h1 {
    margin-top: 6px;
    font-size: 24px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }
}

.not-found__code {
  font-size: 120px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -4px;
  background: linear-gradient(120deg, #4c7bff 0%, #1f4ed8 60%, #8fb3ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.not-found__desc {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--zy-text-secondary);
}

.not-found__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 30px;
}

@keyframes float-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 576px) {
  .not-found__code {
    font-size: 88px;
  }

  .not-found__actions {
    flex-direction: column;
  }
}
</style>
