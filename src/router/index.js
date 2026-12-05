import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'
import routes from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const token = getToken()

  if (to.meta.public) {
    if (to.name === 'Login' && token) {
      const redirect =
        typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/')
          ? to.query.redirect
          : '/dashboard'
      return { path: redirect }
    }
    return true
  }

  if (!token) {
    return {
      path: '/login',
      query: to.fullPath === '/' ? {} : { redirect: to.fullPath }
    }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 智营云` : '智营云 · 企业数据运营管理平台'
})

export default router
