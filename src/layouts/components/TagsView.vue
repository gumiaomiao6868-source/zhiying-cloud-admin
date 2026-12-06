<template>
  <div class="tags-view">
    <el-scrollbar class="tags-view__scroll">
      <div class="tags-track">
        <router-link
          v-for="tab in tabs"
          :key="tab.path"
          :to="tab.path"
          class="tag"
          :class="{ 'is-active': route.path === tab.path }"
        >
          <el-icon class="tag__icon" :size="14"><component :is="tab.icon" /></el-icon>
          <span>{{ tab.title }}</span>
          <el-icon
            v-if="!tab.affix"
            class="tag__close"
            :size="12"
            @click.prevent.stop="closeTab(tab)"
          >
            <Close />
          </el-icon>
        </router-link>
      </div>
    </el-scrollbar>

    <el-dropdown trigger="click" @command="handleCommand">
      <button class="tags-view__more" type="button" aria-label="标签操作">
        <el-icon :size="15"><ArrowDown /></el-icon>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="others">关闭其他</el-dropdown-item>
          <el-dropdown-item command="all">关闭全部</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTabs } from '@/composables/useTabs'
import { getValidSessionUser } from '@/utils/auth'
import { getDefaultRoutePath, getUserMenuPermissions } from '@/utils/permission'
import { onRbacChanged } from '@/utils/rbacEvents'

const route = useRoute()
const router = useRouter()
const { tabs, addTab, removeTab, closeOthers, closeAll } = useTabs()
let unsubscribeRbac = null

watch(
  () => route.path,
  () => {
    if (route.meta?.title) addTab(route)
  },
  { immediate: true }
)

function pruneInaccessibleTabs() {
  const session = getValidSessionUser()
  if (!session) {
    tabs.splice(0, tabs.length)
    return
  }

  const permissions = new Set(getUserMenuPermissions(session))
  for (let index = tabs.length - 1; index >= 0; index -= 1) {
    const tab = tabs[index]
    const permission = tab.permission || router.resolve(tab.path).meta?.permission
    if (permission && !permissions.has(permission)) tabs.splice(index, 1)
  }
}

onMounted(() => {
  unsubscribeRbac = onRbacChanged(pruneInaccessibleTabs)
})

onBeforeUnmount(() => {
  unsubscribeRbac?.()
  unsubscribeRbac = null
})

function closeTab(tab) {
  const wasActive = route.path === tab.path
  const index = removeTab(tab.path)
  if (!wasActive) return

  const next = tabs[Math.max(0, index - 1)] || tabs[0]
  router.push(next ? next.path : getDefaultRoutePath())
}

function handleCommand(command) {
  if (command === 'others') {
    closeOthers(route.path)
    return
  }
  closeAll()
  if (!tabs.some((tab) => tab.path === route.path)) {
    router.push(getDefaultRoutePath())
  }
}
</script>

<style scoped lang="scss">
.tags-view {
  position: sticky;
  top: var(--zy-navbar-height);
  z-index: 899;
  display: flex;
  align-items: center;
  height: var(--zy-tags-height);
  padding: 0 16px 0 20px;
  background: #ffffff;
  border-bottom: 1px solid var(--zy-border-light);
}

.tags-view__scroll {
  flex: 1;
  min-width: 0;
}

.tags-track {
  display: flex;
  align-items: center;
  gap: 6px;
  height: var(--zy-tags-height);
  padding: 8px 0;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  font-size: 12px;
  color: var(--zy-text-regular);
  background: #f6f8fc;
  border: 1px solid transparent;
  border-radius: 7px;
  white-space: nowrap;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    color: var(--zy-primary);
  }

  &.is-active {
    color: var(--zy-primary);
    background: var(--zy-primary-soft);
    border-color: rgba(31, 78, 216, 0.16);
    font-weight: 500;
  }
}

.tag__close {
  border-radius: 50%;
  transition: background 0.2s ease;

  &:hover {
    color: #ffffff;
    background: var(--zy-primary);
  }
}

.tags-view__more {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-left: 10px;
  border: none;
  border-radius: 7px;
  background: #f6f8fc;
  color: var(--zy-text-secondary);
  cursor: pointer;

  &:hover {
    color: var(--zy-primary);
    background: var(--zy-primary-soft);
  }
}
</style>
