<template>
  <div class="login-page">
    <section class="login-brand">
      <div class="brand-grid"></div>
      <div class="glow glow--one"></div>
      <div class="glow glow--two"></div>
      <div class="ring ring--one"></div>
      <div class="ring ring--two"></div>

      <div class="brand-content">
        <div class="brand-head">
          <span class="brand-logo">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="9" fill="url(#loginBrandGradient)" />
              <path
                d="M8.5 20.6c3.1-.8 4.6-3.1 5.4-6.5.8 4.1 2.3 6.2 8 5.4"
                fill="none"
                stroke="#ffffff"
                stroke-width="2.3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="13.9" cy="10.9" r="1.9" fill="#ffffff" />
              <defs>
                <linearGradient id="loginBrandGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#6690ff" />
                  <stop offset="1" stop-color="#2f60f0" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span class="brand-name">
            <strong>{{ systemName }}</strong>
            <small>{{ systemDescription }}</small>
          </span>
        </div>

        <h1 class="brand-title">
          让数据驱动<br />
          <span>每一次经营决策</span>
        </h1>
        <p class="brand-desc">
          {{ brandDescription }}，汇聚用户、商品、订单与销售数据，帮助团队看清经营全貌，
          做出更高效的业务决策。
        </p>

        <ul class="brand-features">
          <li v-for="feature in features" :key="feature.title">
            <span class="feature-icon">
              <el-icon :size="16"><component :is="feature.icon" /></el-icon>
            </span>
            <div class="feature-text">
              <strong>{{ feature.title }}</strong>
              <span>{{ feature.desc }}</span>
            </div>
          </li>
        </ul>

        <div class="metric-card">
          <div class="metric-card__head">
            <span>本月销售额</span>
            <span class="live"><i></i>实时更新</span>
          </div>
          <div class="metric-card__value">¥2,864,520</div>
          <div class="metric-card__trend">
            <span>+18.7%</span>
            <small>较上月</small>
          </div>
          <div class="metric-bars">
            <i
              v-for="(height, index) in bars"
              :key="index"
              :style="{ height: `${height}%`, animationDelay: `${index * 60}ms` }"
            ></i>
          </div>
          <div class="metric-card__axis">
            <span>1月</span>
            <span>6月</span>
            <span>12月</span>
          </div>
          <div class="metric-float">
            <span class="metric-float__icon"
              ><el-icon :size="14"><TrendCharts /></el-icon
            ></span>
            <div>
              <small>订单转化率</small>
              <strong>28.6%</strong>
            </div>
          </div>
        </div>
      </div>

      <footer class="brand-footer">
        <span>© {{ currentYear }} {{ systemName }} · {{ systemDescription }}</span>
        <span class="brand-footer__meta">Data Operations Suite</span>
      </footer>
    </section>

    <section class="login-panel">
      <div class="login-mobile-brand">
        <span class="brand-logo brand-logo--sm">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="9" fill="#1f4ed8" />
            <path
              d="M8.5 20.6c3.1-.8 4.6-3.1 5.4-6.5.8 4.1 2.3 6.2 8 5.4"
              fill="none"
              stroke="#fff"
              stroke-width="2.3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <strong>{{ systemName }}</strong>
      </div>

      <div class="login-card" :class="{ 'is-shaking': shaking }">
        <header class="login-card__head">
          <p class="eyebrow">WELCOME BACK</p>
          <h2>登录{{ systemName }}</h2>
          <p class="login-card__desc">使用企业账号登录{{ brandDescription }}</p>
        </header>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          size="large"
          label-position="top"
          hide-required-asterisk
          class="login-form"
          @submit.prevent
        >
          <el-form-item prop="username" label="账号">
            <el-input
              v-model="form.username"
              placeholder="请输入账号"
              autocomplete="username"
              clearable
              :prefix-icon="User"
              @input="handleUsernameInput"
              @clear="clearRememberedUsername"
            />
          </el-form-item>

          <el-form-item prop="password" label="密码">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              autocomplete="current-password"
              show-password
              :prefix-icon="Lock"
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <div class="login-options">
            <el-checkbox v-model="form.remember" @change="handleRememberChange">
              记住账号
            </el-checkbox>
            <button class="text-link" type="button" @click="handleForgot">忘记密码？</button>
          </div>

          <el-button
            class="login-submit"
            type="primary"
            native-type="button"
            :loading="loading"
            @click="handleLogin"
          >
            <span>{{ loading ? '正在登录…' : '登录控制台' }}</span>
            <el-icon v-if="!loading" class="submit-arrow" :size="15"><Right /></el-icon>
          </el-button>
        </el-form>

        <div class="demo-tip">
          <el-icon class="demo-tip__icon" :size="16"><Key /></el-icon>
          <div class="demo-tip__body">
            <span>演示账号：admin，密码：123456</span>
            <button type="button" @click="fillDemoAccount">一键填入</button>
          </div>
        </div>

        <p class="login-legal">登录即代表您已阅读并同意《服务条款》与《隐私政策》</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login } from '@/api/auth'
import {
  clearAuth,
  setAuthSession,
  getRememberedUsername,
  setRememberedUsername
} from '@/utils/auth'
import { getDefaultRoutePath } from '@/utils/permission'
import { useTabs } from '@/composables/useTabs'
import { useSystemSettings } from '@/composables/useSystemSettings'

const router = useRouter()
const route = useRoute()
const { resetTabs } = useTabs()
const { systemName, systemDescription } = useSystemSettings()
const currentYear = new Date().getFullYear()
const brandDescription = computed(() => systemDescription.value.replace(/[。.!！]+$/u, ''))

const formRef = ref(null)
const loading = ref(false)
const shaking = ref(false)

const form = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 20, message: '账号长度为 3 - 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 24, message: '密码长度为 6 - 24 个字符', trigger: 'blur' }
  ]
}

const features = [
  {
    icon: 'DataLine',
    title: '实时经营看板',
    desc: '核心指标实时汇总，掌握业务动态'
  },
  {
    icon: 'PieChart',
    title: '多维数据洞察',
    desc: '销售趋势与订单结构可视化分析'
  },
  {
    icon: 'Setting',
    title: '精细化运营管理',
    desc: '用户、商品与订单全链路协同'
  }
]

const bars = [38, 52, 44, 68, 58, 76, 64, 86, 72, 92, 80, 100]

onMounted(() => {
  const remembered = getRememberedUsername()
  if (remembered) {
    form.username = remembered
    form.remember = true
  }
})

function clearRememberedUsername() {
  setRememberedUsername('')
}

function handleUsernameInput(value) {
  if (!value) clearRememberedUsername()
}

function handleRememberChange(checked) {
  if (!checked) clearRememberedUsername()
}

function fillDemoAccount() {
  form.username = 'admin'
  form.password = '123456'
  ElMessage.success('已填入演示账号，点击登录即可体验')
}

function handleForgot() {
  ElMessage.info('请联系系统管理员重置登录密码')
}

function triggerShake() {
  shaking.value = true
  setTimeout(() => {
    shaking.value = false
  }, 420)
}

async function handleLogin() {
  if (loading.value) return
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid || loading.value) return

  loading.value = true
  try {
    const result = await login({
      username: form.username.trim(),
      password: form.password
    })
    clearAuth()
    setAuthSession(result.token, result.user)
    resetTabs()
    setRememberedUsername(form.remember ? form.username.trim() : '')

    ElMessage.success(`欢迎回来，${result.user.name}`)
    const requestedRedirect =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : ''
    const redirect =
      requestedRedirect && requestedRedirect !== '/login'
        ? requestedRedirect
        : getDefaultRoutePath(result.user)
    router.replace(redirect)
  } catch {
    triggerShake()
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-page {
  display: grid;
  grid-template-columns: 1.08fr 1fr;
  min-height: 100vh;
  background: #ffffff;
}

/* ---------- 左侧品牌区 ---------- */
.login-brand {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 44px 64px 32px;
  overflow: hidden;
  background:
    radial-gradient(900px 600px at 100% 0%, rgba(47, 96, 240, 0.28), transparent 60%),
    linear-gradient(145deg, #0a1526 0%, #0e1f3d 48%, #0b1a33 100%);
  transition: padding 0.2s ease;
}

.brand-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(80% 80% at 30% 35%, #000 20%, transparent 100%);
  pointer-events: none;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
  animation: breathe 9s ease-in-out infinite;
}

.glow--one {
  width: 380px;
  height: 380px;
  top: -120px;
  right: -80px;
  background: rgba(47, 96, 240, 0.4);
}

.glow--two {
  width: 300px;
  height: 300px;
  bottom: -140px;
  left: -100px;
  background: rgba(14, 165, 233, 0.18);
  animation-delay: -4s;
}

.ring {
  position: absolute;
  border: 1px solid rgba(120, 160, 255, 0.16);
  border-radius: 50%;
  pointer-events: none;
}

.ring--one {
  width: 460px;
  height: 460px;
  top: 8%;
  right: -180px;
}

.ring--two {
  width: 620px;
  height: 620px;
  top: -4%;
  right: -260px;
  border-color: rgba(120, 160, 255, 0.08);
}

.brand-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 470px;
  animation: rise 0.7s ease both;
}

.brand-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-logo {
  width: 40px;
  height: 40px;
  flex-shrink: 0;

  svg {
    width: 100%;
    height: 100%;
    display: block;
    filter: drop-shadow(0 8px 20px rgba(47, 96, 240, 0.45));
  }

  &--sm {
    width: 32px;
    height: 32px;
  }
}

.brand-name {
  display: flex;
  min-width: 0;
  max-width: min(420px, 55vw);
  flex-direction: column;
  line-height: 1.2;

  strong {
    overflow: hidden;
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 2px;
    color: #ffffff;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    overflow: hidden;
    margin-top: 3px;
    font-size: 9px;
    letter-spacing: 2.4px;
    color: rgba(160, 180, 220, 0.6);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.brand-title {
  margin-top: 56px;
  font-size: 40px;
  line-height: 1.32;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #ffffff;

  span {
    background: linear-gradient(100deg, #8fb3ff 0%, #5b8cff 45%, #a8c6ff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
}

.brand-desc {
  margin-top: 20px;
  max-width: 430px;
  font-size: 14px;
  line-height: 1.9;
  color: rgba(178, 195, 228, 0.78);
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 38px;

  li {
    display: flex;
    align-items: center;
    gap: 14px;
  }
}

.feature-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  color: #9dbcff;
  background: rgba(88, 130, 255, 0.12);
  border: 1px solid rgba(120, 160, 255, 0.18);
  border-radius: 10px;
}

.feature-text {
  display: flex;
  flex-direction: column;
  gap: 3px;

  strong {
    font-size: 13px;
    font-weight: 500;
    color: #e8eefc;
  }

  span {
    font-size: 12px;
    color: rgba(148, 168, 205, 0.66);
  }
}

.metric-card {
  position: relative;
  margin-top: 44px;
  padding: 22px 24px 18px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(140, 175, 255, 0.16);
  border-radius: 18px;
  backdrop-filter: blur(14px);
  box-shadow: 0 24px 60px rgba(3, 10, 26, 0.35);
  animation: rise 0.7s ease 0.12s both;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(160deg, rgba(255, 255, 255, 0.08), transparent 45%);
    pointer-events: none;
  }
}

.metric-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(168, 188, 224, 0.8);
}

.live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  font-size: 11px;
  color: #6ee7b7;
  background: rgba(46, 204, 143, 0.1);
  border-radius: 999px;

  i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #2ecc8f;
    box-shadow: 0 0 0 3px rgba(46, 204, 143, 0.18);
    animation: pulse 2s infinite;
  }
}

.metric-card__value {
  margin-top: 12px;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.metric-card__trend {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 4px;

  span {
    font-size: 13px;
    font-weight: 600;
    color: #6ee7b7;
  }

  small {
    font-size: 11px;
    color: rgba(148, 168, 205, 0.6);
  }
}

.metric-bars {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  height: 74px;
  margin-top: 20px;

  i {
    flex: 1;
    min-width: 0;
    border-radius: 4px 4px 2px 2px;
    background: linear-gradient(180deg, rgba(120, 160, 255, 0.95), rgba(47, 96, 240, 0.25));
    transform-origin: bottom;
    animation: grow 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;

    &:nth-child(4n + 1) {
      background: linear-gradient(180deg, rgba(94, 140, 255, 0.7), rgba(47, 96, 240, 0.16));
    }
  }
}

.metric-card__axis {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 10px;
  color: rgba(140, 160, 198, 0.5);
}

.metric-float {
  position: absolute;
  right: -24px;
  bottom: 38px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px 10px 12px;
  background: rgba(15, 32, 62, 0.9);
  border: 1px solid rgba(140, 175, 255, 0.2);
  border-radius: 12px;
  box-shadow: 0 16px 36px rgba(3, 10, 26, 0.4);
  backdrop-filter: blur(10px);

  small {
    display: block;
    font-size: 10px;
    color: rgba(148, 168, 205, 0.72);
  }

  strong {
    display: block;
    margin-top: 2px;
    font-size: 15px;
    color: #ffffff;
  }
}

.metric-float__icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: #9dbcff;
  background: rgba(88, 130, 255, 0.16);
  border-radius: 8px;
}

.brand-footer {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  letter-spacing: 0.3px;
  color: rgba(130, 150, 188, 0.5);

  &__meta {
    letter-spacing: 1.4px;
    text-transform: uppercase;
    font-size: 9px;
  }
}

/* ---------- 右侧登录区 ---------- */
.login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 56px;
  background: radial-gradient(600px 400px at 100% 0%, #f3f7ff 0%, transparent 55%), #ffffff;
}

.login-mobile-brand {
  display: none;
}

.login-card {
  width: 100%;
  max-width: 384px;
  animation: rise 0.65s ease 0.08s both;

  &.is-shaking {
    animation: shake 0.42s ease;
  }
}

.eyebrow {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2.6px;
  color: var(--zy-primary);
}

.login-card__head {
  h2 {
    margin-top: 12px;
    font-size: 28px;
    line-height: 1.35;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: var(--zy-text-primary);
    overflow-wrap: anywhere;
  }
}

.login-card__desc {
  margin-top: 10px;
  font-size: 13px;
  color: var(--zy-text-secondary);
}

.login-form {
  margin-top: 34px;

  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  :deep(.el-form-item__label) {
    padding-bottom: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--zy-text-regular);
    line-height: 1.2;
  }

  :deep(.el-input__wrapper) {
    height: 46px;
    padding: 0 14px;
    border-radius: 10px;
    background: #f7f9fd;
    box-shadow: 0 0 0 1px transparent inset;
    transition:
      box-shadow 0.2s ease,
      background 0.2s ease;

    &:hover {
      background: #f3f6fc;
    }

    &.is-focus {
      background: #ffffff;
      box-shadow: 0 0 0 1.5px var(--zy-primary) inset;
    }
  }

  :deep(.el-input__inner) {
    font-size: 14px;
    color: var(--zy-text-primary);
  }

  :deep(.el-input__prefix) {
    color: #98a4b8;
  }
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -4px 0 24px;

  :deep(.el-checkbox__label) {
    font-size: 13px;
    color: var(--zy-text-regular);
  }

  :deep(.el-checkbox__inner) {
    border-radius: 4px;
  }
}

.text-link {
  border: none;
  background: none;
  padding: 0;
  font-size: 13px;
  color: var(--zy-primary);
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.login-submit {
  width: 100%;
  height: 46px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 1px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(120deg, #2f60f0, #1f4ed8 70%);
  box-shadow: 0 10px 24px rgba(31, 78, 216, 0.28);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    filter 0.2s ease;

  &:hover {
    filter: brightness(1.05);
    box-shadow: 0 14px 30px rgba(31, 78, 216, 0.36);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  .submit-arrow {
    margin-left: 6px;
  }
}

.demo-tip {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 22px;
  padding: 13px 14px;
  background: #f7f9fd;
  border: 1px dashed #d8e0ef;
  border-radius: 10px;
}

.demo-tip__icon {
  margin-top: 2px;
  color: var(--zy-primary);
}

.demo-tip__body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: 1;
  font-size: 12px;
  color: var(--zy-text-secondary);

  button {
    flex-shrink: 0;
    padding: 0;
    border: none;
    background: none;
    font-size: 12px;
    font-weight: 500;
    color: var(--zy-primary);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
}

.login-legal {
  margin-top: 26px;
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
  color: var(--zy-text-placeholder);
}

/* ---------- 动画 ---------- */
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.75;
    transform: scale(1);
  }

  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

@keyframes grow {
  from {
    transform: scaleY(0.1);
    opacity: 0.2;
  }

  to {
    transform: scaleY(1);
    opacity: 1;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.4;
  }
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }

  20% {
    transform: translateX(-7px);
  }

  40% {
    transform: translateX(6px);
  }

  60% {
    transform: translateX(-4px);
  }

  80% {
    transform: translateX(3px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .glow,
  .metric-bars i,
  .live i {
    animation: none;
  }
}

/* ---------- 响应式 ---------- */
@media (max-height: 860px) and (min-width: 993px) {
  .login-brand {
    padding: 30px 56px 22px;
  }

  .brand-title {
    margin-top: 32px;
    font-size: 34px;
  }

  .brand-desc {
    margin-top: 14px;
    font-size: 13px;
    line-height: 1.75;
  }

  .brand-features {
    margin-top: 22px;
    gap: 12px;
  }

  .feature-icon {
    width: 32px;
    height: 32px;
  }

  .metric-card {
    margin-top: 24px;
    padding: 16px 20px 12px;
  }

  .metric-card__value {
    margin-top: 8px;
    font-size: 26px;
  }

  .metric-bars {
    height: 54px;
    margin-top: 14px;
  }

  .brand-footer {
    font-size: 10px;
  }
}

@media (max-height: 720px) and (min-width: 993px) {
  .brand-title {
    margin-top: 22px;
    font-size: 30px;
  }

  .brand-desc {
    display: none;
  }

  .brand-features {
    margin-top: 18px;
    gap: 9px;
  }

  .feature-text span {
    display: none;
  }

  .metric-card {
    margin-top: 18px;
  }

  .metric-bars {
    height: 44px;
  }
}

@media (max-width: 1180px) {
  .login-brand {
    padding: 40px 44px 28px;
  }

  .brand-title {
    font-size: 34px;
  }

  .metric-float {
    right: -8px;
  }
}

@media (max-width: 992px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-brand {
    display: none;
  }

  .login-panel {
    position: relative;
    flex-direction: column;
    padding: 40px 24px;
    background: radial-gradient(700px 420px at 50% -10%, #eef4ff, transparent 60%), #ffffff;
  }

  .login-mobile-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 34px;

    strong {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 1.5px;
      color: var(--zy-text-primary);
    }
  }

  .login-card {
    max-width: 420px;
  }
}

@media (max-width: 576px) {
  .login-panel {
    justify-content: flex-start;
    padding: 28px 20px 40px;
  }

  .login-card__head h2 {
    font-size: 24px;
  }

  .demo-tip__body {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>
