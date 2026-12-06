<template>
  <div
    class="product-image"
    :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${radius}px` }"
  >
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt"
      loading="lazy"
      @error="failed = true"
    />
    <div v-else class="product-image__fallback">
      <el-icon :size="Math.max(16, Math.round(size * 0.34))"><Goods /></el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '商品图片' },
  size: { type: Number, default: 48 },
  radius: { type: Number, default: 8 }
})

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  }
)
</script>

<style scoped lang="scss">
.product-image {
  flex-shrink: 0;
  overflow: hidden;
  background: #f4f6fb;
  border: 1px solid var(--zy-border-light);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.product-image__fallback {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: var(--zy-text-placeholder);
}
</style>
