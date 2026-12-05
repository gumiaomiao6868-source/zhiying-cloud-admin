<template>
  <section class="module-placeholder card-panel">
    <div class="module-placeholder__hero">
      <div class="module-placeholder__icon">
        <div class="module-placeholder__ring"></div>
        <el-icon :size="34"><component :is="icon" /></el-icon>
      </div>
      <span class="module-placeholder__status">
        <i class="dot"></i>
        第一阶段 · 基础框架已就绪
      </span>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>

    <div class="module-placeholder__plan">
      <h4>后续阶段规划</h4>
      <ul>
        <li v-for="(feature, index) in features" :key="feature">
          <span class="num">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="text">{{ feature }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'Grid' },
  features: { type: Array, default: () => [] }
})
</script>

<style scoped lang="scss">
.module-placeholder {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 0;
  min-height: 420px;
  overflow: hidden;
}

.module-placeholder__hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 48px 44px;
  background:
    radial-gradient(420px 260px at 20% 115%, rgba(31, 78, 216, 0.12), transparent 70%),
    linear-gradient(180deg, #fbfcff 0%, #ffffff 100%);
  border-right: 1px solid var(--zy-border-light);

  h3 {
    margin-top: 22px;
    font-size: 20px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    max-width: 400px;
    margin-top: 10px;
    font-size: 13px;
    line-height: 1.8;
    color: var(--zy-text-secondary);
  }
}

.module-placeholder__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 20px;
  color: var(--zy-primary);
  background: linear-gradient(145deg, #ffffff, #eef3ff);
  box-shadow:
    0 10px 26px rgba(31, 78, 216, 0.14),
    inset 0 0 0 1px #e3eafb;
}

.module-placeholder__ring {
  position: absolute;
  inset: -14px;
  border: 1px dashed rgba(31, 78, 216, 0.22);
  border-radius: 28px;
}

.module-placeholder__status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 26px;
  padding: 5px 12px;
  font-size: 12px;
  color: var(--zy-primary);
  background: var(--zy-primary-soft);
  border-radius: 999px;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--zy-primary);
    box-shadow: 0 0 0 3px rgba(31, 78, 216, 0.15);
  }
}

.module-placeholder__plan {
  padding: 44px;
  background: #ffffff;

  h4 {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 1px;
    color: var(--zy-text-secondary);
  }

  ul {
    margin-top: 22px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  li {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 12px;
    border-radius: 10px;
    transition: background 0.2s ease;

    &:hover {
      background: var(--zy-bg-hover);
    }
  }

  .num {
    font-size: 12px;
    font-weight: 600;
    color: var(--zy-primary);
    font-variant-numeric: tabular-nums;
  }

  .text {
    font-size: 14px;
    color: var(--zy-text-regular);
  }
}

@media (max-width: 992px) {
  .module-placeholder {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .module-placeholder__hero {
    padding: 36px 28px 28px;
    border-right: none;
    border-bottom: 1px solid var(--zy-border-light);
  }

  .module-placeholder__plan {
    padding: 28px;
  }
}
</style>
