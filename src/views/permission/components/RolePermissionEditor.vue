<template>
  <div class="permission-editor">
    <div class="permission-editor__head">
      <div>
        <strong>权限配置</strong>
        <p>按业务模块配置菜单访问与操作权限，按钮权限依赖对应菜单权限。</p>
      </div>
      <div class="permission-editor__summary">
        <el-tag type="info" effect="plain" round>{{ menuCount }} 个菜单</el-tag>
        <el-tag type="primary" effect="plain" round>{{ buttonCount }} 项操作</el-tag>
        <el-button link type="primary" @click="selectAll">全选</el-button>
        <el-button link @click="clearAll">清空</el-button>
      </div>
    </div>

    <div class="permission-grid">
      <section
        v-for="module in PERMISSION_MODULES"
        :key="module.key"
        class="permission-module"
        :class="{ 'is-active': isMenuChecked(module) }"
      >
        <header class="permission-module__head">
          <el-checkbox
            :model-value="isMenuChecked(module)"
            @change="(checked) => toggleMenu(module, checked)"
          >
            <strong>{{ module.label }}</strong>
          </el-checkbox>

          <div class="permission-module__tools">
            <span>{{ module.buttons.length }} 项操作</span>
            <el-button
              link
              type="primary"
              :disabled="!isMenuChecked(module) || !module.buttons.length"
              @click="selectModule(module)"
            >
              全选本模块
            </el-button>
          </div>
        </header>

        <div v-if="module.categories.length" class="permission-categories">
          <div
            v-for="category in module.categories"
            :key="category.key"
            class="permission-category"
          >
            <span class="permission-category__label">{{ category.label }}</span>
            <div class="permission-options">
              <el-checkbox
                v-for="permission in category.permissions"
                :key="permission.key"
                :model-value="isButtonChecked(permission.key)"
                :disabled="!isMenuChecked(module)"
                @change="(checked) => toggleButton(permission, checked)"
              >
                {{ permission.label }}
              </el-checkbox>
            </div>
          </div>
        </div>

        <p v-else class="permission-module__empty">该模块暂无独立操作权限</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ALL_BUTTON_PERMISSIONS, ALL_MENU_PERMISSIONS } from '@/constants/permission'
import { PERMISSION_MODULES } from '@/utils/rolePermission'

const props = defineProps({
  menuPermissions: { type: Array, default: () => [] },
  buttonPermissions: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:menuPermissions', 'update:buttonPermissions'])

const menuSet = computed(() => new Set(props.menuPermissions))
const buttonSet = computed(() => new Set(props.buttonPermissions))
const menuCount = computed(() => props.menuPermissions.length)
const buttonCount = computed(() => props.buttonPermissions.length)

function orderMenus(menus) {
  const selected = new Set(menus)
  return ALL_MENU_PERMISSIONS.filter((item) => selected.has(item))
}

function orderButtons(buttons) {
  const selected = new Set(buttons)
  return ALL_BUTTON_PERMISSIONS.filter((item) => selected.has(item))
}

function isMenuChecked(module) {
  return menuSet.value.has(module.menuPermission)
}

function isButtonChecked(permission) {
  return buttonSet.value.has(permission)
}

function toggleMenu(module, checked) {
  if (checked) {
    emit('update:menuPermissions', orderMenus([...props.menuPermissions, module.menuPermission]))
    return
  }

  const moduleButtonKeys = new Set(module.buttons.map((item) => item.key))
  emit(
    'update:menuPermissions',
    orderMenus(props.menuPermissions.filter((item) => item !== module.menuPermission))
  )
  emit(
    'update:buttonPermissions',
    orderButtons(props.buttonPermissions.filter((item) => !moduleButtonKeys.has(item)))
  )
}

function toggleButton(permission, checked) {
  if (checked) {
    emit('update:buttonPermissions', orderButtons([...props.buttonPermissions, permission.key]))
  } else {
    emit(
      'update:buttonPermissions',
      orderButtons(props.buttonPermissions.filter((item) => item !== permission.key))
    )
  }
}

function selectModule(module) {
  emit(
    'update:menuPermissions',
    orderMenus([...props.menuPermissions, module.menuPermission])
  )
  emit(
    'update:buttonPermissions',
    orderButtons([...props.buttonPermissions, ...module.buttons.map((item) => item.key)])
  )
}

function selectAll() {
  emit('update:menuPermissions', [...ALL_MENU_PERMISSIONS])
  emit('update:buttonPermissions', [...ALL_BUTTON_PERMISSIONS])
}

function clearAll() {
  emit('update:menuPermissions', [])
  emit('update:buttonPermissions', [])
}
</script>

<style scoped lang="scss">
.permission-editor__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 16px;

  strong {
    font-size: 14px;
    font-weight: 600;
    color: var(--zy-text-primary);
  }

  p {
    margin-top: 4px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--zy-text-secondary);
  }
}

.permission-editor__summary {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.permission-module {
  padding: 14px 15px 13px;
  background: #fafbfe;
  border: 1px solid var(--zy-border-light);
  border-radius: var(--zy-radius-md);
  transition:
    border-color 0.2s ease,
    background 0.2s ease;

  &.is-active {
    background: #ffffff;
    border-color: #d8e2fb;
  }
}

.permission-module__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  :deep(.el-checkbox__label) {
    font-size: 13.5px;
  }
}

.permission-module__tools {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--zy-text-placeholder);
  white-space: nowrap;

  :deep(.el-button) {
    font-size: 12px;
  }
}

.permission-categories {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--zy-border);
}

.permission-category {
  display: flex;
  gap: 10px;

  & + & {
    margin-top: 7px;
  }
}

.permission-category__label {
  width: 52px;
  flex-shrink: 0;
  padding-top: 1px;
  font-size: 11.5px;
  color: var(--zy-text-placeholder);
}

.permission-options {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;

  :deep(.el-checkbox) {
    height: 22px;
    margin-right: 0;
  }

  :deep(.el-checkbox__label) {
    padding-left: 6px;
    font-size: 12.5px;
    color: var(--zy-text-regular);
  }

  :deep(.el-checkbox.is-disabled .el-checkbox__label) {
    color: var(--zy-text-placeholder);
  }
}

.permission-module__empty {
  margin-top: 10px;
  padding-top: 10px;
  font-size: 12px;
  color: var(--zy-text-placeholder);
  border-top: 1px dashed var(--zy-border);
}

@media (max-width: 768px) {
  .permission-editor__head {
    flex-direction: column;
  }

  .permission-editor__summary {
    flex-wrap: wrap;
  }

  .permission-grid {
    grid-template-columns: 1fr;
  }

  .permission-module__head {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }
}
</style>
