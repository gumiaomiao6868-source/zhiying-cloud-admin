<template>
  <nav class="breadcrumb" aria-label="面包屑导航">
    <template v-for="(item, index) in items" :key="item.path">
      <span v-if="index > 0" class="separator">/</span>
      <router-link
        v-if="index < items.length - 1"
        :to="item.path"
        class="crumb is-link"
      >
        {{ item.title }}
      </router-link>
      <span v-else class="crumb is-current">{{ item.title }}</span>
    </template>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const items = computed(() => {
  const list = [{ path: '/dashboard', title: '控制台' }]
  route.matched.forEach((record) => {
    if (record.meta?.title && record.path !== '/') {
      list.push({ path: record.path, title: record.meta.title })
    }
  })
  return list
})
</script>

<style scoped lang="scss">
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  white-space: nowrap;
}

.crumb {
  transition: color 0.2s ease;

  &.is-link {
    color: var(--zy-text-secondary);

    &:hover {
      color: var(--zy-primary);
    }
  }

  &.is-current {
    color: var(--zy-text-primary);
    font-weight: 500;
  }
}

.separator {
  color: #c3cad8;
}
</style>
