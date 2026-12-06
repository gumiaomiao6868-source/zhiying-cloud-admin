import { createRouter, createWebHistory } from 'vue-router'
import { getValidSessionUser } from '@/utils/auth'
import { getDefaultRoutePath, hasPermission } from '@/utils/permission'
import routes from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const session = getValidSessionUser()

  if (to.meta.public) {
    if (to.name === 'Login' && session) {
      const redirect =
        typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/')
          ? to.query.redirect
          : getDefaultRoutePath(session)
      return { path: redirect }
    }
    return true
  }

  if (!session) {
    return {
      path: '/login',
      query: to.fullPath === '/' ? {} : { redirect: to.fullPath }
    }
  }

  if (to.meta.permission && !hasPermission(to.meta.permission, session)) {
    return { path: '/403' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 智营云` : '智营云 · 企业数据运营管理平台'
})

export default router
