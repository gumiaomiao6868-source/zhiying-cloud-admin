import { createApp } from 'vue'
import ElementPlus, { ElMessage } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import permission from './directives/permission'
import { restoreSession } from './utils/auth'
import { initializeRbacState } from './utils/rbacStorage'
import './styles/index.scss'

const rbacInitResult = initializeRbacState()
restoreSession()

const app = createApp(App)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(ElementPlus, { locale: zhCn })
app.directive('permission', permission)
app.use(router)
app.mount('#app')

if (!rbacInitResult.success) {
  ElMessage.warning(rbacInitResult.message)
}
