<template>
  <div class="forbidden">
    <div class="forbidden__grid"></div>
    <div class="forbidden__inner">
      <p class="forbidden__code">403</p>
      <h1>抱歉，您没有权限访问该页面</h1>
      <p class="forbidden__desc">
        当前账号未获得此页面的访问权限，如需使用请联系系统管理员调整角色权限。
      </p>
      <div class="forbidden__actions">
        <el-button type="primary" size="large" @click="goHome">
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>
        <el-button size="large" @click="router.back()">返回上一页</el-button>
        <el-button
          type="danger"
          plain
          size="large"
          :loading="loggingOut"
          @click="handleLogout"
        >
          <el-icon><SwitchButton /></el-icon>
          退出登录
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { logout as logoutRequest } from '@/api/auth'
import { clearAuth, getValidSessionUser } from '@/utils/auth'
import { getDefaultRoutePath } from '@/utils/permission'
import { useTabs } from '@/composables/useTabs'

const router = useRouter()
const { resetTabs } = useTabs()
const loggingOut = ref(false)

function goHome() {
  router.push(getDefaultRoutePath(getValidSessionUser()))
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
</script>

<style scoped lang="scss">
.forbidden {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100vh;
  overflow: hidden;
  background: #ffffff;
}

.forbidden__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(31, 78, 216, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(31, 78, 216, 0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(50% 50% at 50% 45%, #000 10%, transparent 100%);
}

.forbidden__inner {
  position: relative;
  z-index: 1;
  max-width: 520px;
  padding: 0 24px;
  text-align: center;
  animation: float-in 0.6s ease both;

  h1 {
    margin-top: 8px;
    font-size: 24px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }
}

.forbidden__code {
  font-size: 120px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -4px;
  background: linear-gradient(120deg, #4c7bff 0%, #1f4ed8 60%, #8fb3ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.forbidden__desc {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--zy-text-secondary);
}

.forbidden__actions {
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
  .forbidden__code {
    font-size: 88px;
  }

  .forbidden__actions {
    flex-direction: column;
  }
}
</style>
