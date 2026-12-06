<template>
  <div class="app-wrapper" :class="{ 'is-collapsed': collapsed }">
    <Sidebar :collapsed="collapsed" :mobile="isMobile" :visible="mobileOpen" />

    <transition name="mask-fade">
      <div v-if="isMobile && mobileOpen" class="sidebar-mask" @click="mobileOpen = false"></div>
    </transition>

    <div class="layout-main">
      <Navbar :collapsed="collapsed" @toggle-sidebar="handleToggleSidebar" />
      <TagsView />

      <main class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
import TagsView from './components/TagsView.vue'
import { getValidSessionUser } from '@/utils/auth'
import { hasPermission } from '@/utils/permission'
import { onRbacChanged } from '@/utils/rbacEvents'
import { useTabs } from '@/composables/useTabs'

const route = useRoute()
const router = useRouter()
const { resetTabs } = useTabs()

const collapsed = ref(false)
const isMobile = ref(false)
const mobileOpen = ref(false)
let unsubscribeRbac = null

function handleResize() {
  const mobile = window.innerWidth < 992
  if (mobile !== isMobile.value) {
    isMobile.value = mobile
    mobileOpen.value = false
    if (!mobile) collapsed.value = false
  }
}

function handleToggleSidebar() {
  if (isMobile.value) {
    mobileOpen.value = !mobileOpen.value
  } else {
    collapsed.value = !collapsed.value
  }
}

function handleRbacChanged() {
  const session = getValidSessionUser()
  if (!session) {
    resetTabs()
    router.replace('/login')
    return
  }

  if (route.meta.permission && !hasPermission(route.meta.permission, session)) {
    router.replace('/403')
  }
}

watch(
  () => route.path,
  () => {
    mobileOpen.value = false
  }
)

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  unsubscribeRbac = onRbacChanged(handleRbacChanged)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  unsubscribeRbac?.()
  unsubscribeRbac = null
})
</script>

<style scoped lang="scss">
.app-wrapper {
  min-height: 100vh;
}

.layout-main {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  margin-left: var(--zy-sidebar-width);
  transition: margin-left 0.25s ease;
}

.is-collapsed .layout-main {
  margin-left: var(--zy-sidebar-collapsed-width);
}

.app-main {
  flex: 1;
  min-width: 0;
}

.sidebar-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(9, 18, 36, 0.45);
  backdrop-filter: blur(2px);
}

.mask-fade-enter-active,
.mask-fade-leave-active {
  transition: opacity 0.22s ease;
}

.mask-fade-enter-from,
.mask-fade-leave-to {
  opacity: 0;
}

@media (max-width: 992px) {
  .layout-main {
    margin-left: 0 !important;
  }
}

@media (max-width: 576px) {
  .app-main :deep(.page-container) {
    padding: 14px 14px 22px;
  }
}
</style>
