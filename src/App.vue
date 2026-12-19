<template>
  <router-view />
</template>

<script setup>
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useSystemSettings } from '@/composables/useSystemSettings'

const route = useRoute()
const { systemName, systemDescription } = useSystemSettings()

watchEffect(() => {
  const name = systemName.value
  const description = systemDescription.value
  document.title = route.meta.title ? `${route.meta.title} · ${name}` : `${name} · ${description}`
})
</script>
