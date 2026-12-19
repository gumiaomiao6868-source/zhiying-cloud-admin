<template>
  <aside
    class="sidebar"
    :class="{
      'is-collapsed': collapsed && !mobile,
      'is-mobile': mobile,
      'is-visible': visible
    }"
  >
    <div class="sidebar__brand">
      <span class="brand-mark">
        <img :src="logoUrl" :alt="systemName" />
      </span>
      <transition name="brand-fade">
        <span v-if="!collapsed || mobile" class="brand-text">
          <strong :title="systemName">{{ systemName }}</strong>
          <small :title="systemDescription">{{ systemDescription }}</small>
        </span>
      </transition>
    </div>

    <el-scrollbar class="sidebar__scroll">
      <p v-if="!collapsed || mobile" class="sidebar__group">数据运营</p>
      <el-menu
        :default-active="activePath"
        :collapse="collapsed && !mobile"
        :collapse-transition="false"
        class="sidebar__menu"
        router
      >
        <template v-for="item in visibleMenuRoutes" :key="item.path">
          <el-sub-menu v-if="item.children?.length" :index="item.path">
            <template #title>
              <el-icon><component :is="item.meta.icon" /></el-icon>
              <span class="menu-title">{{ item.meta.title }}</span>
            </template>
            <el-menu-item v-for="child in item.children" :key="child.path" :index="child.path">
              <el-icon><component :is="child.meta.icon" /></el-icon>
              <template #title>
                <span class="menu-title">{{ child.meta.title }}</span>
              </template>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item v-else :index="item.path">
            <el-icon><component :is="item.meta.icon" /></el-icon>
            <template #title>
              <span class="menu-title">{{ item.meta.title }}</span>
            </template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>

    <div class="sidebar__footer">
      <div class="sidebar__version">
        <span class="version-dot"></span>
        <span class="version-text">v1.0.0</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { menuRoutes } from '@/router/menu'
import { getUserMenuPermissions } from '@/utils/permission'
import { useRbacRevision } from '@/composables/useRbacRevision'
import { useSystemSettings } from '@/composables/useSystemSettings'
import logoUrl from '@/assets/logo.svg'

defineProps({
  collapsed: { type: Boolean, default: false },
  mobile: { type: Boolean, default: false },
  visible: { type: Boolean, default: false }
})

const route = useRoute()
const rbacRevision = useRbacRevision()
const { systemName, systemDescription } = useSystemSettings()
const activePath = ref(route.path)
const visibleMenuRoutes = ref([])

function filterMenuRoutes(routes, permissions) {
  return routes.reduce((visible, item) => {
    if (item.meta?.permission && !permissions.has(item.meta.permission)) return visible

    const children = Array.isArray(item.children)
      ? filterMenuRoutes(item.children, permissions)
      : []
    if (item.children?.length && !children.length) return visible

    visible.push(children.length ? { ...item, children } : item)
    return visible
  }, [])
}

watch(
  [() => route.fullPath, rbacRevision],
  () => {
    activePath.value = route.path
    visibleMenuRoutes.value = filterMenuRoutes(menuRoutes, new Set(getUserMenuPermissions()))
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  width: var(--zy-sidebar-width);
  background: linear-gradient(180deg, #10203c 0%, #0b172b 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  transition:
    width 0.25s ease,
    transform 0.28s ease;

  &.is-collapsed {
    width: var(--zy-sidebar-collapsed-width);
  }

  &.is-mobile {
    width: var(--zy-sidebar-width);
    transform: translateX(-100%);
    visibility: hidden;

    &.is-visible {
      transform: translateX(0);
      visibility: visible;
      box-shadow: 24px 0 60px rgba(5, 12, 28, 0.45);
    }
  }
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 11px;
  height: var(--zy-navbar-height);
  padding: 0 20px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.brand-mark {
  width: 34px;
  height: 34px;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    display: block;
    filter: drop-shadow(0 6px 14px rgba(47, 96, 240, 0.4));
  }
}

.brand-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  line-height: 1.15;
  white-space: nowrap;

  strong {
    overflow: hidden;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 1px;
    color: #f6f9ff;
    text-overflow: ellipsis;
  }

  small {
    overflow: hidden;
    margin-top: 3px;
    font-size: 9px;
    letter-spacing: 1.6px;
    color: #5f7199;
    text-overflow: ellipsis;
  }
}

.brand-fade-enter-active {
  transition:
    opacity 0.25s ease 0.05s,
    transform 0.25s ease;
}

.brand-fade-enter-from {
  opacity: 0;
  transform: translateX(-8px);
}

.sidebar__scroll {
  flex: 1;
  padding-top: 18px;
}

.sidebar__group {
  padding: 0 26px 10px;
  font-size: 11px;
  letter-spacing: 1.6px;
  color: #53648a;
  white-space: nowrap;
}

.sidebar__menu {
  width: 100%;
  border-right: none;
  background: transparent;
  padding: 0 12px;

  :deep(.el-menu-item) {
    height: 46px;
    margin-bottom: 4px;
    padding: 0 14px !important;
    font-size: 14px;
    color: var(--zy-sidebar-text);
    border-radius: 10px;
    transition:
      color 0.2s ease,
      background 0.2s ease;

    .el-icon {
      font-size: 17px;
    }

    &:hover {
      color: #eaf0ff;
      background: rgba(255, 255, 255, 0.06);
    }

    &.is-active {
      color: #ffffff;
      background: linear-gradient(135deg, #2f60f0 0%, #1f4ed8 100%);
      box-shadow: 0 8px 20px rgba(31, 78, 216, 0.38);

      .el-icon {
        color: #ffffff;
      }
    }
  }
}

.is-collapsed {
  .sidebar__menu {
    :deep(.el-menu-item) {
      justify-content: center;
      padding: 0 !important;
    }

    :deep(.el-menu-tooltip__trigger) {
      justify-content: center;
      width: 100%;
      padding: 0 !important;
    }
  }
}

.menu-title {
  margin-left: 2px;
  letter-spacing: 0.2px;
}

.sidebar__footer {
  padding: 14px 20px 18px;
  flex-shrink: 0;
  overflow: hidden;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.sidebar__version {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #5c6d92;
  white-space: nowrap;
}

.version-dot {
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #2ecc8f;
  box-shadow: 0 0 0 3px rgba(46, 204, 143, 0.15);
}

.is-collapsed .sidebar__footer {
  padding: 14px 0 18px;
  display: flex;
  justify-content: center;
}

.is-collapsed .version-text {
  display: none;
}

.is-collapsed .sidebar__brand {
  justify-content: center;
  padding: 0;
}
</style>
